/** Virtual fayl tizimi va buyruqlar: brauzerda, serversiz. Toza funksiyalar (React yo‘q). */

export type VfsNode =
  | { readonly kind: 'file'; readonly content: string }
  | { readonly kind: 'dir'; readonly children: Readonly<Record<string, VfsNode>> };

export interface CommandResult {
  readonly output: string;
  readonly cwd: string;
  readonly clear?: boolean;
}

const MAX_LINES = 400;
const MAX_INPUT = 300;

export const HELP_TEXT = [
  'Buyruqlar:',
  '  ls [-l] [-a] [yo‘l]     fayllar ro‘yxati',
  '  cd <papka>              papkaga o‘tish',
  '  pwd                     joriy papka',
  '  cat <fayl>              fayl mazmuni',
  '  grep [-i] [-v] [-c] <andoza> [fayl]   qidirish (oddiy ifoda)',
  '  head / tail [-n N] [fayl]             boshidan / oxiridan N qator',
  '  wc [-l] [fayl]          qatorlar sonini sanash',
  '  sort [-r], uniq [-c]    saralash, takrorlarni sanash',
  '  cut -d <belgi> -f <N> [fayl]          ustunni ajratish',
  '  base64 -d [fayl]        base64 dan o‘qish',
  '  echo <matn>, clear, help',
  'Konveyer: cat fayl | grep so‘z | wc -l',
].join('\n');

export function dir(children: Record<string, VfsNode>): VfsNode {
  return { kind: 'dir', children };
}
export function file(content: string): VfsNode {
  return { kind: 'file', content };
}

/** «a/b/../c» kabi yo‘lni mutlaq va tozalangan ko‘rinishga keltiradi. */
export function resolvePath(cwd: string, input: string): string {
  const parts = (input.startsWith('/') ? input : `${cwd}/${input}`).split('/');
  const out: string[] = [];
  for (const p of parts) {
    if (p === '' || p === '.') continue;
    if (p === '..') out.pop();
    else out.push(p);
  }
  return `/${out.join('/')}`;
}

export function getNode(root: VfsNode, path: string): VfsNode | null {
  let node: VfsNode = root;
  for (const part of path.split('/').filter(Boolean)) {
    if (node.kind !== 'dir') return null;
    const child: VfsNode | undefined = Object.prototype.hasOwnProperty.call(node.children, part) ? node.children[part] : undefined;
    if (!child) return null;
    node = child;
  }
  return node;
}

/** Qo‘shtirnoq ichidagi bo‘shliq va «|» belgilarini hisobga olib so‘zlarga ajratadi; yopilmagan qo‘shtirnoqda null. */
export function tokenize(line: string): string[] | null {
  const tokens: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;
  let has = false;
  for (const ch of line) {
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      has = true;
    } else if (/\s/.test(ch)) {
      if (cur || has) tokens.push(cur);
      cur = '';
      has = false;
    } else cur += ch;
  }
  if (quote) return null;
  if (cur || has) tokens.push(cur);
  return tokens;
}

/** Konveyerni «|» bo‘yicha bo‘ladi (qo‘shtirnoq ichidagi «|» ga tegmaydi). */
export function splitPipeline(line: string): string[] {
  const stages: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;
  for (const ch of line) {
    if (quote) {
      if (ch === quote) quote = null;
      cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === '|') {
      stages.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  stages.push(cur.trim());
  return stages;
}

const lines = (s: string): string[] => (s === '' ? [] : s.replace(/\n$/, '').split('\n'));

interface Flags {
  readonly flags: ReadonlySet<string>;
  readonly values: ReadonlyMap<string, string>;
  readonly rest: readonly string[];
}

/** Bayroqlarni ajratadi. `withValue` dagi bayroq keyingi so‘zni qiymat sifatida oladi; «-n5» ham, «-n 5» ham ishlaydi. */
function parseArgs(args: readonly string[], withValue: readonly string[]): Flags {
  const flags = new Set<string>();
  const values = new Map<string, string>();
  const rest: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i] ?? '';
    if (a.length > 1 && a.startsWith('-') && !/^-\d+$/.test(a)) {
      const letters = a.slice(1);
      let j = 0;
      while (j < letters.length) {
        const f = letters[j] as string;
        if (withValue.includes(f)) {
          const inline = letters.slice(j + 1);
          values.set(f, inline !== '' ? inline : (args[++i] ?? ''));
          break;
        }
        flags.add(f);
        j++;
      }
    } else rest.push(a);
  }
  return { flags, values, rest };
}

class CmdError extends Error {}

function readInput(root: VfsNode, cwd: string, name: string | undefined, stdin: string, cmd: string): string {
  if (name === undefined) return stdin;
  const node = getNode(root, resolvePath(cwd, name));
  if (!node) throw new CmdError(`${cmd}: ${name}: No such file or directory`);
  if (node.kind === 'dir') throw new CmdError(`${cmd}: ${name}: Is a directory`);
  return node.content;
}

function decodeBase64(text: string): string | null {
  try {
    const bin = atob(text.replace(/\s+/g, ''));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  } catch {
    return null;
  }
}

function lsLine(name: string, node: VfsNode): string {
  const size = node.kind === 'file' ? node.content.length : 4096;
  return `${node.kind === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--'} ${String(size).padStart(7)} ${name}${node.kind === 'dir' ? '/' : ''}`;
}

function run(cmd: string, args: readonly string[], stdin: string, cwd: string, root: VfsNode): CommandResult {
  const ok = (output: string, nextCwd: string = cwd): CommandResult => ({ output, cwd: nextCwd });
  switch (cmd) {
    case 'help':
      return ok(HELP_TEXT);
    case 'pwd':
      return ok(cwd);
    case 'echo':
      return ok(args.join(' '));
    case 'cd': {
      const target = resolvePath(cwd, args[0] ?? '/');
      const node = getNode(root, target);
      if (!node) throw new CmdError(`cd: ${args[0] ?? ''}: No such file or directory`);
      if (node.kind !== 'dir') throw new CmdError(`cd: ${args[0] ?? ''}: Not a directory`);
      return ok('', target);
    }
    case 'ls': {
      const { flags, rest } = parseArgs(args, []);
      const path = resolvePath(cwd, rest[0] ?? '.');
      const node = getNode(root, path);
      if (!node) throw new CmdError(`ls: ${rest[0] ?? ''}: No such file or directory`);
      if (node.kind === 'file') return ok(flags.has('l') ? lsLine(rest[0] ?? '', node) : (rest[0] ?? ''));
      const names = Object.keys(node.children).filter((n) => flags.has('a') || !n.startsWith('.')).sort();
      const shown = names.map((n) => {
        const child = node.children[n];
        return child ? (flags.has('l') ? lsLine(n, child) : `${n}${child.kind === 'dir' ? '/' : ''}`) : n;
      });
      return ok(shown.join('\n'));
    }
    case 'cat': {
      if (args.length === 0) return ok(stdin);
      return ok(args.map((a) => readInput(root, cwd, a, stdin, 'cat').replace(/\n$/, '')).join('\n'));
    }
    case 'grep': {
      const { flags, rest } = parseArgs(args, []);
      const pattern = rest[0];
      if (pattern === undefined) throw new CmdError('grep: andoza kerak. Masalan: grep -i "failed" auth.log');
      let re: RegExp;
      try {
        re = new RegExp(pattern, flags.has('i') ? 'i' : '');
      } catch {
        throw new CmdError(`grep: noto‘g‘ri andoza: ${pattern}`);
      }
      const src = lines(readInput(root, cwd, rest[1], stdin, 'grep'));
      const hit = src.filter((l) => re.test(l) !== flags.has('v'));
      return ok(flags.has('c') ? String(hit.length) : hit.join('\n'));
    }
    case 'head':
    case 'tail': {
      const { values, rest } = parseArgs(args, ['n']);
      const nRaw = values.get('n') ?? '10';
      const n = Number(nRaw);
      if (!Number.isInteger(n) || n < 0) throw new CmdError(`${cmd}: noto‘g‘ri son: ${nRaw}`);
      const src = lines(readInput(root, cwd, rest[0], stdin, cmd));
      return ok((cmd === 'head' ? src.slice(0, n) : n === 0 ? [] : src.slice(-n)).join('\n'));
    }
    case 'wc': {
      const { flags, rest } = parseArgs(args, []);
      const text = readInput(root, cwd, rest[0], stdin, 'wc');
      const n = lines(text).length;
      if (flags.has('l')) return ok(String(n));
      const words = text.split(/\s+/).filter(Boolean).length;
      return ok(`${n} ${words} ${text.length}`);
    }
    case 'sort': {
      const { flags, rest } = parseArgs(args, []);
      const sorted = lines(readInput(root, cwd, rest[0], stdin, 'sort')).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      return ok((flags.has('r') ? sorted.reverse() : sorted).join('\n'));
    }
    case 'uniq': {
      const { flags, rest } = parseArgs(args, []);
      const out: { line: string; n: number }[] = [];
      for (const l of lines(readInput(root, cwd, rest[0], stdin, 'uniq'))) {
        const last = out[out.length - 1];
        if (last && last.line === l) last.n++;
        else out.push({ line: l, n: 1 });
      }
      return ok(out.map((o) => (flags.has('c') ? `${String(o.n).padStart(6)} ${o.line}` : o.line)).join('\n'));
    }
    case 'cut': {
      const { values, rest } = parseArgs(args, ['d', 'f']);
      const d = values.get('d') ?? '\t';
      const f = Number(values.get('f'));
      if (!Number.isInteger(f) || f < 1) throw new CmdError('cut: -f N kerak (N ≥ 1). Masalan: cut -d " " -f 1');
      return ok(lines(readInput(root, cwd, rest[0], stdin, 'cut')).map((l) => l.split(d)[f - 1] ?? '').join('\n'));
    }
    case 'base64': {
      const { flags, rest } = parseArgs(args, []);
      if (!flags.has('d')) throw new CmdError('base64: faqat «-d» (dekodlash) qo‘llanadi');
      const text = readInput(root, cwd, rest[0], stdin, 'base64');
      const decoded = decodeBase64(text);
      if (decoded === null) throw new CmdError('base64: noto‘g‘ri kirish');
      return ok(decoded);
    }
    default:
      throw new CmdError(`${cmd}: buyruq topilmadi. «help» yozing.`);
  }
}

/** Bir qator buyruqni (konveyer bilan) bajaradi. Xatolar matn sifatida qaytadi, istisno otilmaydi. */
export function executePipeline(rawInput: string, cwd: string, root: VfsNode): CommandResult {
  const line = rawInput.trim();
  if (!line) return { output: '', cwd };
  if (line.length > MAX_INPUT) return { output: 'Buyruq juda uzun.', cwd };
  if (line === 'clear') return { output: '', cwd, clear: true };
  let stdin = '';
  let current = cwd;
  try {
    const stages = splitPipeline(line);
    if (stages.some((st) => st === '')) return { output: 'Xato: konveyerda bo‘sh buyruq.', cwd };
    for (const stage of stages) {
      const tokens = tokenize(stage);
      if (tokens === null) return { output: 'Xato: qo‘shtirnoq yopilmagan.', cwd };
      const [cmd, ...args] = tokens;
      if (!cmd) return { output: 'Xato: konveyerda bo‘sh buyruq.', cwd };
      const res = run(cmd, args, stdin, current, root);
      stdin = res.output;
      current = res.cwd;
    }
  } catch (e) {
    if (e instanceof CmdError) return { output: e.message, cwd };
    throw e;
  }
  const all = lines(stdin);
  const output = all.length > MAX_LINES ? `${all.slice(0, MAX_LINES).join('\n')}\n… (${all.length - MAX_LINES} qator yashirildi; grep yoki head bilan toraytiring)` : stdin;
  return { output, cwd: current };
}

/** Tab: oxirgi so‘zni joriy papka (yoki ko‘rsatilgan yo‘l) bo‘yicha to‘ldirish nomzodlari. */
export function completions(line: string, cwd: string, root: VfsNode): string[] {
  const word = line.split(/\s+/).pop() ?? '';
  const slash = word.lastIndexOf('/');
  const dirPart = slash >= 0 ? word.slice(0, slash + 1) : '';
  const prefix = slash >= 0 ? word.slice(slash + 1) : word;
  const node = getNode(root, resolvePath(cwd, dirPart || '.'));
  if (!node || node.kind !== 'dir') return [];
  return Object.entries(node.children)
    .filter(([name]) => name.startsWith(prefix) && (prefix.startsWith('.') || !name.startsWith('.')))
    .map(([name, n]) => `${dirPart}${name}${n.kind === 'dir' ? '/' : ''}`)
    .sort();
}

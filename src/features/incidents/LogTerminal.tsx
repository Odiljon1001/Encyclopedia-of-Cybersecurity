import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { VfsScenario } from '@/data/vfsScenarios';
import { completions, executePipeline } from '@/lib/vfs';
import { cn } from '@/lib/utils';

interface Line {
  readonly id: number;
  readonly prompt: string;
  readonly cmd: string;
  readonly out: string;
}

const norm = (s: string): string => s.trim().toLowerCase();

/** Hodisa loglarini brauzerdagi virtual terminalda tekshirish. Hech narsa serverga yuborilmaydi. */
export function LogTerminal({ env }: { env: VfsScenario }) {
  const [cwd, setCwd] = useState(env.cwd);
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [solved, setSolved] = useState<Record<number, boolean>>({});
  const [showHint, setShowHint] = useState<Record<number, boolean>>({});
  const nextId = useRef(1);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const promptOf = (path: string) => `${env.user}@${env.hostname}:${path}$`;

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const submit = (raw: string) => {
    const res = executePipeline(raw, cwd, env.root);
    if (res.clear) setLines([]);
    else setLines((l) => [...l, { id: nextId.current++, prompt: promptOf(cwd), cmd: raw, out: res.output }]);
    setCwd(res.cwd);
    if (raw.trim()) setHistory((h) => [...h.slice(-49), raw]);
    setCursor(null);
    setValue('');
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit(value);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const i = cursor === null ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(i);
      setValue(history[i] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cursor === null) return;
      const i = cursor + 1;
      if (i >= history.length) {
        setCursor(null);
        setValue('');
      } else {
        setCursor(i);
        setValue(history[i] ?? '');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const options = completions(value, cwd, env.root);
      if (options.length === 0) return;
      const words = value.split(/(\s+)/);
      const last = words.pop() ?? '';
      const common = options.reduce((a, b) => {
        let i = 0;
        while (i < a.length && a[i] === b[i]) i++;
        return a.slice(0, i);
      });
      if (options.length > 1 && common.length <= last.length) {
        setLines((l) => [...l, { id: nextId.current++, prompt: promptOf(cwd), cmd: value, out: options.join('  ') }]);
      }
      setValue([...words, options.length === 1 ? (options[0] as string) : common].join(''));
    }
  };

  const check = (i: number) => {
    const task = env.tasks[i];
    if (!task) return;
    setSolved((s) => ({ ...s, [i]: norm(answers[i] ?? '') === norm(task.a) }));
  };

  const doneCount = Object.values(solved).filter(Boolean).length;

  return (
    <section aria-label="Log terminali" className="space-y-4">
      <div role="presentation" className="rounded-lg border border-line bg-[#0b1220] p-3 font-mono text-sm text-green-300" onClick={() => inputRef.current?.focus()}>
        <div ref={logRef} role="log" aria-live="polite" aria-label="Terminal chiqishi" className="max-h-72 overflow-y-auto whitespace-pre-wrap break-words">
          <p className="text-slate-400">Virtual muhit: haqiqiy tizim emas. «help» — buyruqlar ro‘yxati. Tab — to‘ldirish, ↑/↓ — tarix.</p>
          {lines.map((l) => (
            <div key={l.id}>
              <p><span className="text-cyan-300">{l.prompt}</span> {l.cmd}</p>
              {l.out ? <p className="text-slate-200">{l.out}</p> : null}
            </div>
          ))}
        </div>
        <div className="mt-1 flex items-center gap-2">
          <label htmlFor="vfs-input" className="shrink-0 text-cyan-300">{promptOf(cwd)}</label>
          <input
            id="vfs-input"
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={300}
            aria-label="Buyruq kiriting"
            className="min-h-11 min-w-0 flex-1 bg-transparent text-slate-100 outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Boshlash uchun:</span>
        {env.tips.map((tip) => (
          <button key={tip} type="button" onClick={() => submit(tip)} className="min-h-11 rounded-md border border-line bg-surface px-3 font-mono text-xs hover:border-accent">
            {tip}
          </button>
        ))}
      </div>

      {env.tasks.length > 0 ? (
      <div className="card p-4">
        <h3 className="font-semibold">Tekshiruv savollari ({doneCount}/{env.tasks.length})</h3>
        <ol className="mt-3 space-y-4">
          {env.tasks.map((t, i) => (
            <li key={t.q}>
              <p className="text-sm font-medium">{i + 1}. {t.q}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <input
                  value={answers[i] ?? ''}
                  onChange={(e) => setAnswers((a) => ({ ...a, [i]: e.target.value }))}
                  onKeyDown={(e) => { if (e.key === 'Enter') check(i); }}
                  aria-label={`Javob ${i + 1}`}
                  maxLength={80}
                  className={cn('min-h-11 min-w-0 flex-1 rounded-md border bg-surface px-3 text-sm', solved[i] ? 'border-good' : 'border-line')}
                />
                <button type="button" onClick={() => check(i)} className="min-h-11 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg">Tekshirish</button>
                <button type="button" onClick={() => setShowHint((s) => ({ ...s, [i]: !s[i] }))} className="min-h-11 rounded-md border border-line px-3 text-sm">Maslahat</button>
              </div>
              {solved[i] === true ? (
                <p className="mt-1 flex items-center gap-1 text-sm text-good"><Check aria-hidden="true" className="h-4 w-4" /> To‘g‘ri</p>
              ) : solved[i] === false ? (
                <p role="alert" className="mt-1 text-sm text-bad">Noto‘g‘ri. Loglarni yana tekshiring.</p>
              ) : null}
              {showHint[i] ? <p className="mt-1 break-words font-mono text-xs text-muted">{t.hint}</p> : null}
            </li>
          ))}
        </ol>
      </div>
      ) : null}
    </section>
  );
}

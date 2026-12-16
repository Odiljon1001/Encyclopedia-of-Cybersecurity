import { describe, expect, it } from 'vitest';
import { completions, dir, executePipeline, file, resolvePath, splitPipeline, tokenize } from './vfs';

const root = dir({
  var: dir({
    log: dir({
      'auth.log': file(['Failed password for root from 10.0.0.5', 'Accepted password for ali from 10.0.0.9', 'Failed password for admin from 10.0.0.5', 'Failed password for root from 10.0.0.7'].join('\n')),
    }),
  }),
  home: dir({ 'note.b64': file('aGVsbG8gd29ybGQ='), '.hidden': file('x') }),
});
const run = (cmd: string, cwd = '/') => executePipeline(cmd, cwd, root);

describe('vfs: yo‘llar va so‘zlarga ajratish', () => {
  it('resolvePath', () => {
    expect(resolvePath('/var/log', '..')).toBe('/var');
    expect(resolvePath('/var/log', '../../home/./x')).toBe('/home/x');
    expect(resolvePath('/', '../..')).toBe('/');
    expect(resolvePath('/a', '/b/c')).toBe('/b/c');
  });
  it('tokenize va splitPipeline qo‘shtirnoqni hisobga oladi', () => {
    expect(tokenize('grep -i "Failed password" auth.log')).toEqual(['grep', '-i', 'Failed password', 'auth.log']);
    expect(tokenize('grep "oxiri')).toBeNull();
    expect(splitPipeline('grep "a|b" f | wc -l')).toEqual(['grep "a|b" f', 'wc -l']);
  });
});

describe('vfs: buyruqlar', () => {
  it('cd va pwd, xato holatlar', () => {
    const r = run('cd var/log');
    expect(r.cwd).toBe('/var/log');
    expect(run('cd ..', '/var/log').cwd).toBe('/var');
    expect(run('cd yoq').output).toMatch(/No such file/);
    expect(run('cd /home/note.b64').output).toMatch(/Not a directory/);
    expect(run('pwd', '/var').output).toBe('/var');
  });
  it('ls: yashirin fayllar faqat -a bilan', () => {
    expect(run('ls /home').output).toBe('note.b64');
    expect(run('ls -a /home').output).toContain('.hidden');
    expect(run('ls -l /var').output).toMatch(/^drwx/);
  });
  it('cat va mavjud bo‘lmagan fayl', () => {
    expect(run('cat /var/log/auth.log').output.split('\n')).toHaveLength(4);
    expect(run('cat /yoq').output).toBe('cat: /yoq: No such file or directory');
  });
  it('konveyer: grep | wc -l', () => {
    expect(run('cat /var/log/auth.log | grep "Failed password" | wc -l').output).toBe('3');
    expect(run('grep -c Failed /var/log/auth.log').output).toBe('3');
    expect(run('grep -v Failed /var/log/auth.log').output).toMatch(/Accepted/);
    expect(run('grep -i failed /var/log/auth.log | wc -l').output).toBe('3');
  });
  it('cut | sort | uniq -c bilan eng ko‘p IP ni topish', () => {
    const r = run('grep Failed /var/log/auth.log | cut -d " " -f 6 | sort | uniq -c | sort -r | head -n 1').output;
    expect(r.trim()).toMatch(/^2 10\.0\.0\.5$/);
  });
  it('head va tail', () => {
    expect(run('head -n 1 /var/log/auth.log').output).toMatch(/^Failed password for root from 10\.0\.0\.5$/);
    expect(run('tail -n1 /var/log/auth.log').output).toMatch(/10\.0\.0\.7$/);
  });
  it('base64 -d', () => {
    expect(run('cat /home/note.b64 | base64 -d').output).toBe('hello world');
    expect(run('base64 -d /home/note.b64').output).toBe('hello world');
    expect(run('echo !!! | base64 -d').output).toMatch(/noto‘g‘ri/);
  });
  it('noto‘g‘ri kirishlar istisno otmaydi', () => {
    expect(run('nimadir').output).toMatch(/buyruq topilmadi/);
    expect(run('grep "(" /var/log/auth.log').output).toMatch(/noto‘g‘ri andoza/);
    expect(run('grep "a').output).toMatch(/qo‘shtirnoq/);
    expect(run('cat x |').output).toMatch(/bo‘sh buyruq/);
    expect(run('head -n -2 /var/log/auth.log').output).toMatch(/noto‘g‘ri son/);
    expect(run('clear').clear).toBe(true);
    expect(run('   ').output).toBe('');
  });
  it('uzun natija qisqartiriladi', () => {
    const big = dir({ 'big.txt': file(Array.from({ length: 1000 }, (_, i) => `row ${i}`).join('\n')) });
    const r = executePipeline('cat big.txt', '/', big);
    expect(r.output).toMatch(/qator yashirildi/);
  });
});

describe('vfs: Tab to‘ldirish', () => {
  it('fayl va papka nomlari', () => {
    expect(completions('cat /var/log/au', '/', root)).toEqual(['/var/log/auth.log']);
    expect(completions('cd v', '/', root)).toEqual(['var/']);
    expect(completions('ls ', '/home', root)).toEqual(['note.b64']);
  });
});

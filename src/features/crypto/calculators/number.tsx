import { useMemo, useState } from 'react';
import { BigField, ErrorLine, Grid, Output, parseAll } from './shared';
import { curveB, dhExchange, ecMul, extendedGcd, factorize, isPrime, modInverse, modPow, MAX_FACTOR_INPUT, rsaPipeline } from '@/lib/cryptoMath';

export function A4Modular() {
  const [a, setA] = useState('17');
  const [b, setB] = useState('13');
  const [m, setM] = useState('3120');
  const v = parseAll([a, b, m] as const);
  let body = null;
  if (v) {
    const [A, B, M] = v;
    if (M <= 0n) body = <ErrorLine>Modul m musbat bo‘lishi kerak.</ErrorLine>;
    else if (B < 0n) body = <ErrorLine>Daraja b manfiy bo‘lmasligi kerak.</ErrorLine>;
    else {
      const g = extendedGcd(((A % M) + M) % M, M);
      const inv = modInverse(A, M);
      body = (
        <Output>{`${A}^${B} mod ${M} = ${modPow(A, B, M)}\nEKUB(${A}, ${M}) = ${g.gcd}\nTeskari ${A}⁻¹ mod ${M} = ${inv ?? 'mavjud emas (o‘zaro tub emas)'}`}</Output>
      );
    }
  }
  return (
    <div>
      <Grid>
        <BigField label="Asos a" value={a} onChange={setA} />
        <BigField label="Daraja b" value={b} onChange={setB} />
        <BigField label="Modul m" value={m} onChange={setM} />
      </Grid>
      {body}
    </div>
  );
}

export function A5Primes() {
  const [n, setN] = useState('3233');
  const v = parseAll([n] as const);
  const res = useMemo(() => {
    if (!v) return null;
    const [N] = v;
    return { N, prime: isPrime(N), factors: factorize(N) };
  }, [v]);
  return (
    <div>
      <BigField label="Tekshiriladigan son N" value={n} onChange={setN} hint={`Ko‘paytuvchilarga ajratish ${MAX_FACTOR_INPUT} gacha.`} />
      {res ? (
        <Output>{`N = ${res.N}\nTub sonmi: ${res.prime ? 'ha' : 'yo‘q'}\nKo‘paytuvchilar: ${res.factors ? res.factors.join(' × ') : 'ko‘rsatilmaydi (son juda katta yoki < 2)'}`}</Output>
      ) : null}
    </div>
  );
}

export function A6DiffieHellman() {
  const [p, setP] = useState('23');
  const [g, setG] = useState('5');
  const [a, setA] = useState('6');
  const [b, setB] = useState('15');
  const v = parseAll([p, g, a, b] as const);
  let body = null;
  if (v) {
    const [P, G, A, B] = v;
    if (P < 3n || !isPrime(P)) body = <ErrorLine>p tub son bo‘lishi kerak (≥ 3).</ErrorLine>;
    else if (G < 2n || G >= P || A < 1n || B < 1n) body = <ErrorLine>2 ≤ g &lt; p va a, b ≥ 1 bo‘lishi kerak.</ErrorLine>;
    else {
      const r = dhExchange(P, G, A, B);
      body = (
        <Output>{`Ochiq: p=${P}, g=${G}\nAlisa A = gᵃ mod p = ${r.A}\nBob   B = gᵇ mod p = ${r.B}\nAlisa K = Bᵃ mod p = ${r.alice}\nBob   K = Aᵇ mod p = ${r.bob}\nMos: ${r.alice === r.bob ? 'ha ✓' : 'yo‘q'}`}</Output>
      );
    }
  }
  return (
    <div>
      <Grid>
        <BigField label="Ochiq tub son p" value={p} onChange={setP} />
        <BigField label="Generator g" value={g} onChange={setG} />
        <BigField label="Alisaning maxfiy a" value={a} onChange={setA} />
        <BigField label="Bobning maxfiy b" value={b} onChange={setB} />
      </Grid>
      {body}
    </div>
  );
}

export function A7Rsa() {
  const [f, setF] = useState({ p: '61', q: '53', e: '17', m: '65', h: '42' });
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));
  const v = parseAll([f.p, f.q, f.e, f.m, f.h] as const);
  const res = v ? rsaPipeline(...v) : null;
  const stages =
    res?.ok && v
      ? (() => {
          const [p, q, e, m] = v;
          const r = res.value;
          return [
            ['C1 · Tub sonlar', `p = ${p}, q = ${q}`],
            ['C2 · Modul', `n = p·q = ${r.n}`],
            ['C3 · Eyler funksiyasi', `φ(n) = (p−1)(q−1) = ${r.phi}`],
            ['C4 · Ochiq daraja', `e = ${e}, EKUB(e, φ) = 1`],
            ['C5 · Maxfiy daraja', `d = e⁻¹ mod φ(n) = ${r.d}`],
            ['C6 · Ochiq kalit', `(e=${e}, n=${r.n})`],
            ['C7 · Maxfiy kalit', `(d=${r.d}, n=${r.n})`],
            ['C8 · Shifrlash', `c = mᵉ mod n = ${m}^${e} mod ${r.n} = ${r.cipher}`],
            ['C9 · Deshifrlash', `m = cᵈ mod n = ${r.decrypted}${r.decrypted === m ? ' ✓' : ''}`],
            ['C10 · Raqamli imzo', `s = hᵈ mod n = ${r.signature} → sᵉ mod n = ${r.verified} (${r.valid ? 'to‘g‘ri ✓' : 'mos emas'})`],
          ] as const;
        })()
      : null;
  return (
    <div>
      <Grid>
        <BigField label="C1 · Tub son p" value={f.p} onChange={set('p')} />
        <BigField label="C1 · Tub son q" value={f.q} onChange={set('q')} />
        <BigField label="C4 · Ochiq daraja e" value={f.e} onChange={set('e')} />
        <BigField label="C8 · Xabar m (< n)" value={f.m} onChange={set('m')} />
        <BigField label="C10 · Xesh h (< n)" value={f.h} onChange={set('h')} />
      </Grid>
      {res && !res.ok ? <ErrorLine>{res.error}</ErrorLine> : null}
      {stages ? (
        <ol className="mt-4 grid gap-2 sm:grid-cols-2">
          {stages.map(([t, val]) => (
            <li key={t} className="rounded-md border border-line bg-surface-2 p-3">
              <h4 className="text-sm font-semibold">{t}</h4>
              <code className="mt-1 block break-words font-mono text-xs">{val}</code>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

export function A8Elliptic() {
  const [f, setF] = useState({ p: '97', a: '2', gx: '3', gy: '6', d: '7' });
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));
  const v = parseAll([f.p, f.a, f.gx, f.gy, f.d] as const);
  let body = null;
  if (v) {
    const [p, a, gx, gy, d] = v;
    if (p < 5n || !isPrime(p)) body = <ErrorLine>p tub son bo‘lishi kerak (≥ 5).</ErrorLine>;
    else if (gx < 0n || gx >= p || gy < 0n || gy >= p) body = <ErrorLine>G koordinatalari 0 dan p−1 gacha bo‘lishi kerak.</ErrorLine>;
    else if (d < 1n) body = <ErrorLine>Maxfiy skalyar d ≥ 1 bo‘lishi kerak.</ErrorLine>;
    else {
      const b = curveB([gx, gy], a, p);
      const disc = (((4n * a ** 3n + 27n * b * b) % p) + p) % p;
      if (disc === 0n) body = <ErrorLine>Egri chiziq singulyar (4a³+27b² ≡ 0). Boshqa parametrlar tanlang.</ErrorLine>;
      else {
        const Q = ecMul(d, [gx, gy], a, p);
        body = (
          <Output>{`Egri chiziq: y² ≡ x³ + ${a}x + ${b} (mod ${p})   (b: G nuqtadan topildi)\nTayanch nuqta G = (${gx}, ${gy})\nMaxfiy d = ${d}\nOchiq kalit Q = d·G = ${Q ? `(${Q[0]}, ${Q[1]})` : 'cheksizlikdagi nuqta O'}`}</Output>
        );
      }
    }
  }
  return (
    <div>
      <Grid>
        <BigField label="Tub maydon p" value={f.p} onChange={set('p')} />
        <BigField label="Koeffitsiyent a" value={f.a} onChange={set('a')} />
        <BigField label="G nuqta x" value={f.gx} onChange={set('gx')} />
        <BigField label="G nuqta y" value={f.gy} onChange={set('gy')} />
        <BigField label="Maxfiy skalyar d" value={f.d} onChange={set('d')} />
      </Grid>
      {body}
    </div>
  );
}

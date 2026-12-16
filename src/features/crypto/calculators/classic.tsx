import { useEffect, useMemo, useState } from 'react';
import { ErrorLine, Grid, Output } from './shared';
import { InputField } from '@/components/ui/Field';
import { caesar, hammingHex, sha256Hex, toHex, vigenere, xorBytes } from '@/lib/cryptoMath';

export function A1Classic() {
  const [text, setText] = useState('ATTACK AT DAWN');
  const [shift, setShift] = useState('3');
  const [key, setKey] = useState('UZBEKISTAN');
  const k = Number.parseInt(shift, 10);
  const res = useMemo(() => {
    if (!Number.isFinite(k)) return null;
    const c = caesar(text, k);
    const v = vigenere(text, key);
    return { c, cBack: caesar(c, -k), v, vBack: vigenere(v, key, true) };
  }, [text, k, key]);
  return (
    <div>
      <Grid>
        <InputField label="Ochiq matn (lotin harflari)" value={text} maxLength={200} onChange={(e) => setText(e.target.value)} />
        <InputField label="Sezar siljishi k" value={shift} inputMode="numeric" onChange={(e) => setShift(e.target.value)} error={Number.isFinite(k) ? undefined : 'Butun son kiriting.'} />
        <InputField label="Vijiner kaliti (A–Z)" value={key} maxLength={40} onChange={(e) => setKey(e.target.value)} error={/[A-Za-z]/.test(key) ? undefined : 'Kamida bitta lotin harfi kerak.'} />
      </Grid>
      {res ? (
        <Output>
          {`Sezar (k=${k})\nShifrlangan:  ${res.c}\nQaytarilgan:  ${res.cBack}\n\nVijiner («${key}»)\nShifrlangan:  ${res.v}\nQaytarilgan:  ${res.vBack}`}
        </Output>
      ) : null}
    </div>
  );
}

export function A2Xor() {
  const [msg, setMsg] = useState('AES-GCM-256');
  const [key, setKey] = useState('KEY2026');
  const res = useMemo(() => {
    const enc = new TextEncoder();
    const data = enc.encode(msg);
    const k = enc.encode(key);
    const c = xorBytes(data, k);
    return { hex: toHex(c), back: new TextDecoder().decode(xorBytes(c, k)) };
  }, [msg, key]);
  return (
    <div>
      <Grid>
        <InputField label="Xabar" value={msg} maxLength={200} onChange={(e) => setMsg(e.target.value)} />
        <InputField label="Kalit" value={key} maxLength={60} onChange={(e) => setKey(e.target.value)} error={key ? undefined : 'Kalit bo‘sh bo‘lmasligi kerak.'} />
      </Grid>
      <Output>{`Shifrmatn (hex): ${res.hex}\nQaytarilgan:     ${res.back}`}</Output>
    </div>
  );
}

export function A3Hash() {
  const [a, setA] = useState('CyberEdu Lab A3');
  const [b, setB] = useState('CyberEdu Lab A4');
  const [res, setRes] = useState<{ ha: string; hb: string; diff: number } | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    let live = true;
    Promise.all([sha256Hex(a), sha256Hex(b)])
      .then(([ha, hb]) => {
        if (!live) return;
        setErr('');
        setRes({ ha, hb, diff: hammingHex(ha, hb) });
      })
      .catch(() => live && setErr('Brauzer SHA-256 ni qo‘llab-quvvatlamaydi (HTTPS yoki zamonaviy brauzer kerak).'));
    return () => {
      live = false;
    };
  }, [a, b]);
  return (
    <div>
      <Grid>
        <InputField label="Kirish A" value={a} maxLength={200} onChange={(e) => setA(e.target.value)} />
        <InputField label="Kirish B (bitta belgi o‘zgargan)" value={b} maxLength={200} onChange={(e) => setB(e.target.value)} />
      </Grid>
      {err ? <ErrorLine>{err}</ErrorLine> : null}
      {res ? (
        <Output>{`SHA-256(A): ${res.ha}\nSHA-256(B): ${res.hb}\nFarqli bitlar: ${res.diff} / 256 (${((res.diff / 256) * 100).toFixed(1)}%)${a === b ? '\n(kirishlar bir xil, farq 0)' : ''}`}</Output>
      ) : null}
    </div>
  );
}

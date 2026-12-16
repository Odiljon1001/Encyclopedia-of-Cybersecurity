import { useState } from 'react';
import { ErrorLine, Grid, Output } from './shared';
import { Button } from '@/components/ui/Button';
import { InputField } from '@/components/ui/Field';
import { caesar, vigenere } from '@/lib/cryptoMath';
import { copyText } from '@/lib/clipboard';
import { cn } from '@/lib/utils';
import {
  aesDecrypt,
  aesEncrypt,
  atbash,
  base64Decode,
  base64Encode,
  railFence,
  rsaDecrypt,
  rsaEncrypt,
  rsaGenerate,
  xorDecryptHex,
  xorEncryptHex,
} from '@/lib/textCipher';
import type { RsaKeyPair, TextResult } from '@/lib/textCipher';
import { toast } from '@/store/toast';

type AlgoId = 'caesar' | 'vigenere' | 'atbash' | 'rail' | 'xor' | 'base64' | 'aes' | 'rsa';
interface Algo {
  id: AlgoId;
  name: string;
  level: string;
  warn: string;
}
const ALGOS: readonly Algo[] = [
  { id: 'caesar', name: 'Sezar', level: 'Klassik', warn: 'Faqat lotin harflari. Bir necha soniyada buziladi: haqiqiy sirlar uchun ishlatmang.' },
  { id: 'vigenere', name: 'Vijiner', level: 'Klassik', warn: 'Faqat lotin harflari. Qisqa kalit bilan chastota tahlili orqali buziladi.' },
  { id: 'atbash', name: 'Atbash', level: 'Klassik', warn: 'Kalitsiz shifr: alifbo teskari yoziladi. Faqat o‘yin va tarix uchun.' },
  { id: 'rail', name: 'Rail Fence', level: 'Klassik', warn: 'Belgilar o‘rni almashadi (transpozitsiya). Barcha tillar va belgilar ishlaydi, lekin oson buziladi.' },
  { id: 'xor', name: 'XOR (hex)', level: 'O‘quv', warn: 'Takrorlanuvchi kalitli XOR haqiqiy himoya bermaydi. Kalit qisqa bo‘lsa, matn tez ochiladi.' },
  { id: 'base64', name: 'Base64', level: 'Kodlash', warn: 'Bu shifrlash EMAS: kalit yo‘q, har kim bir bosishda o‘qiydi. Parolni «Base64 bilan yashirish» xavfsizlik emas.' },
  { id: 'aes', name: 'AES-256-GCM', level: 'Zamonaviy', warn: 'Haqiqiy shifrlash. Xavfsizlik parol kuchiga bog‘liq: parol yo‘qolsa, matnni tiklab bo‘lmaydi.' },
  { id: 'rsa', name: 'RSA-OAEP', level: 'Zamonaviy', warn: 'Ochiq kalit bilan shifrlanadi, maxfiy kalit bilan ochiladi. Faqat qisqa matn (190 bayt). Maxfiy kalitni hech kimga bermang.' },
];

export function A12Studio() {
  const [algo, setAlgo] = useState<AlgoId>('caesar');
  const [decrypt, setDecrypt] = useState(false);
  const [text, setText] = useState('Salom, Kiberxavfsizlik!');
  const [shift, setShift] = useState('3');
  const [key, setKey] = useState('UZBEKISTAN');
  const [rails, setRails] = useState('3');
  const [pw, setPw] = useState('');
  const [pair, setPair] = useState<RsaKeyPair | null>(null);
  const [pubIn, setPubIn] = useState('');
  const [privIn, setPrivIn] = useState('');
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<TextResult | null>(null);
  const meta = ALGOS.find((a) => a.id === algo) ?? ALGOS[0]!;

  const reset = () => setRes(null);
  const pickAlgo = (id: AlgoId) => {
    setAlgo(id);
    reset();
  };

  const run = async () => {
    setBusy(true);
    try {
      const k = Number.parseInt(shift, 10);
      const r = Number.parseInt(rails, 10);
      let out: TextResult;
      switch (algo) {
        case 'caesar':
          out = Number.isFinite(k) ? { ok: true, value: caesar(text, decrypt ? -k : k) } : { ok: false, error: 'Siljish butun son bo‘lishi kerak.' };
          break;
        case 'vigenere':
          out = /[A-Za-z]/.test(key) ? { ok: true, value: vigenere(text, key, decrypt) } : { ok: false, error: 'Kalitda kamida bitta lotin harfi kerak.' };
          break;
        case 'atbash':
          out = { ok: true, value: atbash(text) };
          break;
        case 'rail':
          out = Number.isFinite(r) && r >= 2 ? { ok: true, value: railFence(text, r, decrypt) } : { ok: false, error: 'Qatorlar soni 2 yoki undan ko‘p bo‘lishi kerak.' };
          break;
        case 'xor':
          out = decrypt ? xorDecryptHex(text, key) : xorEncryptHex(text, key);
          break;
        case 'base64':
          out = decrypt ? base64Decode(text) : { ok: true, value: base64Encode(text) };
          break;
        case 'aes':
          out = decrypt ? await aesDecrypt(text, pw) : await aesEncrypt(text, pw);
          break;
        case 'rsa':
          out = decrypt ? await rsaDecrypt(text, privIn) : await rsaEncrypt(text, pubIn);
          break;
      }
      setRes(out);
    } finally {
      setBusy(false);
    }
  };

  const makeKeys = async () => {
    setBusy(true);
    try {
      const p = await rsaGenerate();
      setPair(p);
      setPubIn(p.publicKey);
      setPrivIn(p.privateKey);
      reset();
    } catch {
      setRes({ ok: false, error: 'Brauzer RSA kalit yarata olmadi (HTTPS yoki zamonaviy brauzer kerak).' });
    } finally {
      setBusy(false);
    }
  };

  const useAsInput = () => {
    if (res?.ok) {
      setText(res.value);
      setDecrypt((d) => !d);
      reset();
    }
  };
  const copy = async () => {
    if (!res?.ok) return;
    const done = await copyText(res.value);
    if (done) toast.success('Nusxalandi.');
    else toast.error('Nusxalab bo‘lmadi.');
  };

  const area = 'min-h-24 w-full rounded-md border border-line bg-surface p-3 font-mono text-base text-fg sm:text-sm';
  const needsKeyAlpha = algo === 'vigenere' || algo === 'xor';

  return (
    <div>
      <div role="radiogroup" aria-label="Algoritm" className="flex flex-wrap gap-2">
        {ALGOS.map((a) => (
          <button
            key={a.id}
            type="button"
            role="radio"
            aria-checked={algo === a.id}
            onClick={() => pickAlgo(a.id)}
            className={cn('min-h-11 rounded-full border px-4 text-sm', algo === a.id ? 'border-accent bg-accent font-medium text-accent-fg' : 'border-line bg-surface hover:border-accent')}
          >
            {a.name}
          </button>
        ))}
      </div>
      <p className="mt-3 rounded-md bg-warn-soft p-3 text-sm text-warn">
        <strong>{meta.level}. </strong>
        {meta.warn}
      </p>

      {algo !== 'atbash' ? (
        <div role="radiogroup" aria-label="Amal" className="mt-4 inline-flex rounded-md border border-line p-1">
          {[false, true].map((d) => (
            <button key={String(d)} type="button" role="radio" aria-checked={decrypt === d} onClick={() => { setDecrypt(d); reset(); }} className={cn('min-h-10 rounded px-4 text-sm', decrypt === d ? 'bg-accent font-medium text-accent-fg' : 'hover:bg-surface-2')}>
              {d ? (algo === 'base64' ? 'Dekodlash' : 'Deshifrlash') : algo === 'base64' ? 'Kodlash' : 'Shifrlash'}
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-4 space-y-3">
        <div className="space-y-1.5">
          <label htmlFor="studio-text" className="block text-sm font-medium">
            {decrypt ? 'Shifrmatn' : 'Sizning matningiz'}
          </label>
          <textarea id="studio-text" className={area} maxLength={2000} value={text} onChange={(e) => { setText(e.target.value); reset(); }} />
        </div>
        <Grid>
          {algo === 'caesar' ? <InputField label="Siljish k" value={shift} inputMode="numeric" onChange={(e) => setShift(e.target.value)} /> : null}
          {needsKeyAlpha ? <InputField label={algo === 'vigenere' ? 'Kalit (lotin harflari)' : 'Kalit (istalgan matn)'} value={key} maxLength={60} autoComplete="off" onChange={(e) => setKey(e.target.value)} /> : null}
          {algo === 'rail' ? <InputField label="Qatorlar soni" value={rails} inputMode="numeric" onChange={(e) => setRails(e.target.value)} /> : null}
          {algo === 'aes' ? <InputField label="Parol" type="password" value={pw} autoComplete="off" hint="Kamida 8 ta belgi tavsiya etiladi. Parol qayerga ham yuborilmaydi." onChange={(e) => setPw(e.target.value)} /> : null}
        </Grid>
        {algo === 'rsa' ? (
          <div className="space-y-3">
            <Button variant="secondary" onClick={() => void makeKeys()} disabled={busy}>
              {pair ? 'Yangi kalit juftligi yaratish' : 'Kalit juftligini yaratish (2048 bit)'}
            </Button>
            <div className="space-y-1.5">
              <label htmlFor="studio-pub" className="block text-sm font-medium">Ochiq kalit (shifrlash uchun)</label>
              <textarea id="studio-pub" className={area} value={pubIn} onChange={(e) => setPubIn(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="studio-priv" className="block text-sm font-medium">Maxfiy kalit (deshifrlash uchun)</label>
              <textarea id="studio-priv" className={area} value={privIn} onChange={(e) => setPrivIn(e.target.value)} />
              <p className="text-xs text-muted">Kalit faqat brauzeringizda yaratiladi va hech qayerga yuborilmaydi. Sahifa yangilansa, yo‘qoladi.</p>
            </div>
          </div>
        ) : null}
      </div>

      <Button className="mt-4" onClick={() => void run()} disabled={busy}>
        {busy ? 'Bajarilmoqda…' : decrypt ? (algo === 'base64' ? 'Dekodlash' : 'Deshifrlash') : algo === 'base64' ? 'Kodlash' : 'Shifrlash'}
      </Button>

      {res?.ok ? (
        <>
          <Output label="Natija">{res.value}</Output>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => void copy()}>Nusxalash</Button>
            {algo !== 'atbash' ? (
              <Button variant="secondary" onClick={useAsInput}>
                Natijani teskari amalga qo‘yish
              </Button>
            ) : null}
          </div>
        </>
      ) : res ? (
        <ErrorLine>{res.error}</ErrorLine>
      ) : null}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Grid, Output } from './shared';
import { InputField } from '@/components/ui/Field';
import { passwordEntropy, stegoDecode, stegoEncode } from '@/lib/cryptoMath';

export function A9Pki() {
  const [cn, setCn] = useState('portal.example.uz');
  const [ca, setCa] = useState('Example Root CA');
  return (
    <div>
      <Grid>
        <InputField label="Server nomi (CN)" value={cn} maxLength={80} onChange={(e) => setCn(e.target.value)} />
        <InputField label="Ildiz CA nomi" value={ca} maxLength={80} onChange={(e) => setCa(e.target.value)} />
      </Grid>
      <Output label="Zanjir namunasi">
        {`NAMUNA (haqiqiy sertifikat tekshirilmaydi)\n\n[0] Server:      CN=${cn}\n                KeyUsage: digitalSignature\n                imzolagan → [1]\n[1] Oraliq CA:  CN=Example Issuing CA\n                imzolagan → [2]\n[2] Ildiz CA:   CN=${ca}\n                o‘z-o‘zini imzolagan; brauzer/OT ishonch ro‘yxatida`}
      </Output>
      <p className="mt-2 text-xs text-muted">Brauzer zanjirni pastdan yuqoriga tekshiradi: har imzo yuqoridagi sertifikat kaliti bilan, oxirida ildiz ishonchli ro‘yxatda bo‘lishi kerak.</p>
    </div>
  );
}

const RATING = { weak: 'ZAIF', moderate: 'O‘RTACHA', strong: 'KUCHLI (taxminan)' } as const;

export function A10Entropy() {
  const [pw, setPw] = useState('Namuna#2026!Parol');
  const e = useMemo(() => passwordEntropy(pw), [pw]);
  return (
    <div>
      <InputField label="Namuna parol" value={pw} maxLength={80} autoComplete="off" hint="Haqiqiy parolingizni kiritmang. Hisob brauzerda bajariladi va hech qayerga yuborilmaydi." onChange={(ev) => setPw(ev.target.value)} />
      <Output>{`Uzunlik L: ${e.length}\nBelgilar to‘plami R: ${e.pool}\nEntropiya E = L·log₂(R): ${e.bits.toFixed(1)} bit\nBaho: ${RATING[e.rating]}`}</Output>
    </div>
  );
}

export function A11Stego() {
  const [cover, setCover] = useState('Salom, bu oddiy matn');
  const [secret, setSecret] = useState('FLAG{demo}');
  const res = useMemo(() => {
    const stego = stegoEncode(cover, secret);
    return { stego, hidden: stego.length - cover.length, decoded: stegoDecode(stego) };
  }, [cover, secret]);
  return (
    <div>
      <Grid>
        <InputField label="Ko‘rinadigan matn" value={cover} maxLength={120} onChange={(e) => setCover(e.target.value)} error={cover ? undefined : 'Matn bo‘sh bo‘lmasligi kerak.'} />
        <InputField label="Yashirin xabar" value={secret} maxLength={60} onChange={(e) => setSecret(e.target.value)} />
      </Grid>
      <Output>{`Ko‘rinadigan: «${cover}» (${cover.length} belgi)\nStego natija: «${res.stego}» (${res.stego.length} belgi)\nKo‘rinmas qo‘shilgan belgilar: ${res.hidden}\nChiqarib olingan xabar: «${res.decoded}»`}</Output>
    </div>
  );
}

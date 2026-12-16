import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { InputField, SelectField } from '@/components/ui/Field';
import { KURSLAR, YONALISHLAR, givenName, validateLogin, validateRegister } from '@/lib/validation';
import type { FieldErrors, LoginInput, RegisterInput } from '@/lib/validation';
import { useAuthStore } from '@/store/auth';
import { toast } from '@/store/toast';

const REGISTER_FIELDS: readonly (keyof RegisterInput)[] = ['familiya', 'ism', 'sharif', 'yonalish', 'kurs', 'login', 'password'];

function fieldError(field: string | undefined, message: string): FieldErrors<RegisterInput> {
  const key = REGISTER_FIELDS.find((f) => f === field) ?? 'login';
  return { [key]: message };
}

export function LoginForm() {
  const login = useAuthStore((s) => s.login);
  const [values, setValues] = useState<LoginInput>({ login: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<LoginInput>>({});
  const [busy, setBusy] = useState(false);

  const set = (k: keyof LoginInput, v: string) => {
    setValues((s) => ({ ...s, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateLogin(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setBusy(true);
    const res = await login(values);
    setBusy(false);
    if (res.ok) toast.success(`Xush kelibsiz, ${givenName(res.value.fio)}!`);
    else if (res.field === 'login') setErrors({ login: res.error });
    else setErrors({ password: res.error });
  };

  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate className="space-y-4" aria-label="Kirish">
      <InputField label="Login" value={values.login} onChange={(e) => set('login', e.target.value)} error={errors.login} autoComplete="username" autoCapitalize="none" required />
      <InputField label="Parol" type="password" value={values.password} onChange={(e) => set('password', e.target.value)} error={errors.password} autoComplete="current-password" required />
      <Button type="submit" loading={busy} className="w-full">
        Kirish
      </Button>
    </form>
  );
}

export function RegisterForm() {
  const register = useAuthStore((s) => s.register);
  const [values, setValues] = useState<RegisterInput>({ familiya: '', ism: '', sharif: '', yonalish: '', kurs: '', login: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<RegisterInput>>({});
  const [busy, setBusy] = useState(false);

  const set = (k: keyof RegisterInput, v: string) => {
    setValues((s) => ({ ...s, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateRegister(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setBusy(true);
    try {
      const res = await register(values);
      if (res.ok) toast.success('Profil yaratildi. Omad!');
      else setErrors(fieldError(res.field, res.error));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Profilni yaratib bo‘lmadi.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate className="space-y-4" aria-label="Ro‘yxatdan o‘tish">
      <div className="grid gap-4 sm:grid-cols-3">
        <InputField label="Familiya" value={values.familiya} onChange={(e) => set('familiya', e.target.value)} error={errors.familiya} autoComplete="family-name" required />
        <InputField label="Ism" value={values.ism} onChange={(e) => set('ism', e.target.value)} error={errors.ism} autoComplete="given-name" required />
        <InputField label="Otasining ismi" value={values.sharif} onChange={(e) => set('sharif', e.target.value)} error={errors.sharif} hint="Ixtiyoriy." autoComplete="additional-name" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Yo‘nalish" value={values.yonalish} onChange={(e) => set('yonalish', e.target.value)} error={errors.yonalish} placeholder="Tanlang" options={YONALISHLAR.map((y) => ({ value: y, label: y }))} required />
        <SelectField label="Kurs" value={values.kurs} onChange={(e) => set('kurs', e.target.value)} error={errors.kurs} placeholder="Tanlang" options={KURSLAR.map((k) => ({ value: k, label: `${k}-kurs` }))} required />
      </div>
      <InputField label="Login" value={values.login} onChange={(e) => set('login', e.target.value)} error={errors.login} hint="3–24 belgi: lotin harflari, raqam, nuqta, chiziq." autoComplete="username" autoCapitalize="none" required />
      <InputField label="Parol" type="password" value={values.password} onChange={(e) => set('password', e.target.value)} error={errors.password} hint="Kamida 8 belgi, harf va raqam bilan." autoComplete="new-password" required />
      <Button type="submit" loading={busy} className="w-full">
        Profil yaratish
      </Button>
      <p className="text-xs text-muted">Ma’lumotlar faqat shu brauzerda saqlanadi; serverga yuborilmaydi.</p>
    </form>
  );
}

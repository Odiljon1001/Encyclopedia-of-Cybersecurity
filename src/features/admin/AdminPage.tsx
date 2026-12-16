import { Download, Plus, Trash2, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { InputField, SelectField } from '@/components/ui/Field';
import { entries, entryById } from '@/data/content';
import { FIELDS } from '@/data/fields';
import { SECTIONS } from '@/data/sections';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { browserKV } from '@/lib/storage';
import {
  changeCount,
  emptyOverrides,
  isEmpty,
  MAX_FILE_BYTES,
  parseOverrides,
  serializeOverrides,
  validateNewEntry,
} from '@/lib/overrides';
import type { EditableKey, Fields, NewEntry, OverridesFile } from '@/lib/overrides';
import { toast } from '@/store/toast';
import type { Entry, SectionId } from '@/types';

const DRAFT_KEY = 'enc.admin.draft.v1';
const area =
  'min-h-24 w-full rounded-md border border-line bg-surface px-3 py-2 text-base text-fg placeholder:text-muted sm:text-sm';

function loadDraft(): OverridesFile {
  try {
    const raw = browserKV.get(DRAFT_KEY);
    if (raw) {
      const r = parseOverrides(raw);
      if (r.ok) return r.value;
    }
  } catch {
    /* buzilgan qoralama: bo‘sh bilan boshlaymiz */
  }
  return emptyOverrides();
}

/** Mavzuda tahrirlanadigan maydonlar: asosiylari + bo‘limga xos maydonlar. */
function fieldsFor(section: SectionId): { key: EditableKey; label: string }[] {
  const base: { key: EditableKey; label: string }[] = [
    { key: 'n', label: 'Nomi' },
    { key: 'yr', label: 'Yil / davr' },
    { key: 'ta', label: 'Qisqa tavsif' },
  ];
  const extra = FIELDS[section].map((f) => ({ key: f.key as EditableKey, label: f.label }));
  return [...base, ...extra];
}

export default function AdminPage() {
  useDocumentTitle('Kontent muharriri');
  const [draft, setDraft] = useState<OverridesFile>(loadDraft);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [nw, setNw] = useState<NewEntry>({ id: '', section: 'proto', n: '', ta: '' });
  const [nwError, setNwError] = useState<{ field?: string | undefined; error: string } | null>(null);

  const save = (next: OverridesFile) => {
    setDraft(next);
    if (!browserKV.set(DRAFT_KEY, JSON.stringify(next))) toast.error('Qoralama brauzerda saqlanmadi. Faylni yuklab oling.');
  };

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? entries.filter((e) => e.n.toLowerCase().includes(q) || e.id.includes(q)) : entries;
    return list.slice(0, 60);
  }, [query]);

  const entry: Entry | undefined = selectedId ? entryById.get(selectedId) : undefined;
  const hidden = entry ? draft.hide.includes(entry.id) : false;
  const takenIds = useMemo(() => new Set([...entries.map((e) => e.id), ...draft.add.map((a) => a.id)]), [draft.add]);

  const setField = (e: Entry, key: EditableKey, value: string) => {
    const current: Fields = { ...(draft.edit[e.id] ?? {}) };
    const original = (e as unknown as Record<string, unknown>)[key];
    const base = typeof original === 'string' ? original : '';
    if (value === base) delete current[key];
    else current[key] = value;
    const edit = { ...draft.edit };
    if (Object.keys(current).length === 0) delete edit[e.id];
    else edit[e.id] = current;
    save({ ...draft, edit });
  };

  const toggleHide = (e: Entry) =>
    save({ ...draft, hide: hidden ? draft.hide.filter((x) => x !== e.id) : [...draft.hide, e.id] });

  const addEntry = () => {
    const res = validateNewEntry({ ...nw, id: nw.id.trim() }, takenIds);
    if (!res.ok) {
      setNwError({ field: res.field, error: res.error });
      return;
    }
    setNwError(null);
    save({ ...draft, add: [...draft.add, res.value] });
    setNw({ id: '', section: nw.section, n: '', ta: '' });
    toast.success('Yangi mavzu qoralamaga qo‘shildi.');
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([serializeOverrides(draft)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'overrides.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const onImport = async (ev: ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      toast.error('Fayl juda katta.');
      return;
    }
    const res = parseOverrides(await file.text());
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    save(res.value);
    toast.success('Fayl yuklandi. Endi uni davom ettirishingiz mumkin.');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'Kontent muharriri' }]} />
        <h1 className="text-2xl font-bold">Kontent muharriri</h1>
        <p className="mt-2 rounded-md bg-warn-soft p-3 text-sm text-warn">
          Bu muharrir <strong>faqat sizning brauzeringizda</strong> qoralama tayyorlaydi: saytdagi ma’lumot o‘zgarmaydi va boshqalar buni ko‘rmaydi. Natija — <code>overrides.json</code> fayli. Uni loyihadagi <code>content/overrides.json</code> o‘rniga qo‘yib, GitHub’ga yuklasangiz, sayt qayta quriladi va o‘zgarishlar hammaga ko‘rinadi.
          Avval joriy <code>content/overrides.json</code> faylini «Fayl» bo‘limidan yuklang, aks holda eski tahrirlar yo‘qoladi.
        </p>
      </div>

      <section aria-labelledby="ed-h" className="card space-y-4 p-4">
        <h2 id="ed-h" className="text-lg font-semibold">1. Mavzuni tahrirlash</h2>
        <InputField label="Qidirish (nom yoki ID)" value={query} onChange={(e) => setQuery(e.target.value)} maxLength={60} />
        <SelectField label={`Mavzu (${matches.length} ta ko‘rsatilmoqda)`} value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
          <option value="">— tanlang —</option>
          {matches.map((e) => (
            <option key={e.id} value={e.id}>{e.n} ({e.id})</option>
          ))}
        </SelectField>
        {entry ? (
          <div className="space-y-4">
            {fieldsFor(entry.section).map(({ key, label }) => {
              const original = (entry as unknown as Record<string, unknown>)[key];
              const value = draft.edit[entry.id]?.[key] ?? (typeof original === 'string' ? original : '');
              const id = `f-${entry.id}-${key}`;
              return (
                <div key={key} className="space-y-1.5">
                  <label htmlFor={id} className="block text-sm font-medium">{label}</label>
                  <textarea id={id} className={area} rows={key === 'n' || key === 'yr' ? 1 : 3} value={value} maxLength={5000} onChange={(e) => setField(entry, key, e.target.value)} />
                </div>
              );
            })}
            <Button variant={hidden ? 'secondary' : 'danger'} onClick={() => toggleHide(entry)}>
              <Trash2 aria-hidden="true" className="h-4 w-4" />
              {hidden ? 'Yashirishni bekor qilish' : 'Mavzuni yashirish (saytdan olib tashlash)'}
            </Button>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="new-h" className="card space-y-4 p-4">
        <h2 id="new-h" className="text-lg font-semibold">2. Yangi mavzu qo‘shish</h2>
        <InputField label="ID (lotin, kichik harf, «-»)" value={nw.id} onChange={(e) => setNw({ ...nw, id: e.target.value })} error={nwError?.field === 'id' ? nwError.error : undefined} maxLength={61} />
        <SelectField label="Bo‘lim" value={nw.section} onChange={(e) => setNw({ ...nw, section: e.target.value as SectionId })} error={nwError?.field === 'section' ? nwError.error : undefined}>
          {SECTIONS.map((s) => (
            <option key={s.id} value={s.id}>{s.title}</option>
          ))}
        </SelectField>
        <InputField label="Nomi" value={nw.n} onChange={(e) => setNw({ ...nw, n: e.target.value })} error={nwError?.field === 'n' ? nwError.error : undefined} maxLength={200} />
        <InputField label="Qisqa tavsif" value={nw.ta} onChange={(e) => setNw({ ...nw, ta: e.target.value })} error={nwError?.field === 'ta' ? nwError.error : undefined} maxLength={500} />
        {fieldsFor(nw.section)
          .filter((f) => f.key !== 'n' && f.key !== 'ta')
          .map(({ key, label }) => {
            const id = `nw-${key}`;
            return (
              <div key={key} className="space-y-1.5">
                <label htmlFor={id} className="block text-sm font-medium">{label} <span className="font-normal text-muted">(ixtiyoriy)</span></label>
                <textarea id={id} className={area} rows={key === 'yr' ? 1 : 3} maxLength={5000} value={nw[key] ?? ''} onChange={(e) => setNw({ ...nw, [key]: e.target.value })} />
              </div>
            );
          })}
        <Button onClick={addEntry}>
          <Plus aria-hidden="true" className="h-4 w-4" /> Qoralamaga qo‘shish
        </Button>
      </section>

      <section aria-labelledby="file-h" className="card space-y-4 p-4">
        <h2 id="file-h" className="text-lg font-semibold">3. Fayl</h2>
        {isEmpty(draft) ? (
          <p className="text-sm text-muted">Qoralama bo‘sh.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {Object.keys(draft.edit).map((id) => (
              <li key={`e-${id}`}>Tahrir: <strong>{entryById.get(id)?.n ?? id}</strong> ({Object.keys(draft.edit[id] ?? {}).join(', ')})</li>
            ))}
            {draft.add.map((a) => (
              <li key={`a-${a.id}`}>
                Yangi: <strong>{a.n}</strong>{' '}
                <button type="button" className="text-bad underline" onClick={() => save({ ...draft, add: draft.add.filter((x) => x.id !== a.id) })}>olib tashlash</button>
              </li>
            ))}
            {draft.hide.map((id) => (
              <li key={`h-${id}`}>Yashirilgan: <strong>{entryById.get(id)?.n ?? id}</strong></li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          <Button onClick={download} disabled={isEmpty(draft)}>
            <Download aria-hidden="true" className="h-4 w-4" /> overrides.json yuklab olish ({changeCount(draft)})
          </Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            <Upload aria-hidden="true" className="h-4 w-4" /> Mavjud faylni yuklash
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-label="overrides.json faylini tanlash" onChange={(e) => void onImport(e)} />
          <Button variant="ghost" onClick={() => setConfirmClear(true)} disabled={isEmpty(draft)}>Qoralamani tozalash</Button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Qoralama tozalansinmi?"
        description="Brauzerdagi barcha tahrirlar o‘chadi. Yuklab olingan fayl saqlanib qoladi."
        confirmLabel="Tozalash"
        danger
        onConfirm={() => {
          save(emptyOverrides());
          setConfirmClear(false);
        }}
      />
    </div>
  );
}

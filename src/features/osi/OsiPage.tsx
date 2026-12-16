import { useSearchParams } from 'react-router-dom';
import { ArpTab } from './ArpTab';
import { EncapTab } from './EncapTab';
import { HeadersTab } from './HeadersTab';
import { LayersTab } from './LayersTab';
import { NatTab } from './NatTab';
import { PortsTab } from './PortsTab';
import { QuizTab } from './QuizTab';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { cn } from '@/lib/utils';

const TABS = [
  { id: 'qatlamlar', label: 'Qatlamlar' },
  { id: 'inkapsulyatsiya', label: 'Inkapsulyatsiya' },
  { id: 'sarlavhalar', label: 'Sarlavhalar' },
  { id: 'nat', label: 'Router va NAT' },
  { id: 'arp', label: 'ARP' },
  { id: 'portlar', label: 'Portlar' },
  { id: 'test', label: 'Test' },
] as const;
type TabId = (typeof TABS)[number]['id'];

const isTab = (v: string | null): v is TabId => TABS.some((t) => t.id === v);

export default function OsiPage() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const tab: TabId = isTab(raw) ? raw : 'qatlamlar';
  const current = TABS.find((t) => t.id === tab);
  useDocumentTitle(`OSI va TCP/IP · ${current?.label ?? ''}`);

  return (
    <div className="mx-auto max-w-4xl" data-section="proto">
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'OSI va TCP/IP simulyatori' }]} />
      <h1 className="text-2xl font-bold">OSI va TCP/IP simulyatori</h1>
      <p className="mt-1 text-muted">Tarmoq modellari, paket sarlavhalari, NAT va ARP: bosqichma-bosqich, o‘zingiz boshqarib.</p>

      <div role="tablist" aria-label="Bo‘limlar" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            id={`osi-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls="osi-panel"
            onClick={() => setParams(t.id === 'qatlamlar' ? {} : { tab: t.id }, { replace: true })}
            className={cn('min-h-11 shrink-0 rounded-full border px-4 text-sm', tab === t.id ? 'border-accent bg-accent-soft font-medium text-accent' : 'border-line bg-surface text-muted hover:text-fg')}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id="osi-panel" role="tabpanel" aria-labelledby={`osi-tab-${tab}`} className="mt-4">
        {tab === 'qatlamlar' ? <LayersTab /> : null}
        {tab === 'inkapsulyatsiya' ? <EncapTab /> : null}
        {tab === 'sarlavhalar' ? <HeadersTab /> : null}
        {tab === 'nat' ? <NatTab /> : null}
        {tab === 'arp' ? <ArpTab /> : null}
        {tab === 'portlar' ? <PortsTab /> : null}
        {tab === 'test' ? <QuizTab /> : null}
      </div>
    </div>
  );
}

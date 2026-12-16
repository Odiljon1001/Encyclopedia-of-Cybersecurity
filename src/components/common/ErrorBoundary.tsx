import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface Props {
  children: ReactNode;
  /** Router o‘zgarganda boundary qayta tiklanishi uchun */
  resetKey?: string;
}
interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidUpdate(prev: Props): void {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) console.error('UI xatosi:', error, info.componentStack);
    // Yangi versiya chiqqanda eski lazy-modul yuklanmasa, sahifani bir marta o‘zimiz yangilaymiz
    if (/dynamically imported module|Importing a module script failed|Loading chunk/i.test(error.message)) {
      try {
        if (window.sessionStorage.getItem('enc.chunkReload') !== '1') {
          window.sessionStorage.setItem('enc.chunkReload', '1');
          window.location.reload();
        }
      } catch {
        /* sessionStorage mavjud emas: qo‘lda yangilash tugmasi qoladi */
      }
    }
  }

  override render(): ReactNode {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="card mx-auto my-10 max-w-md space-y-3 p-6 text-center">
        <AlertTriangle aria-hidden="true" className="mx-auto h-8 w-8 text-bad" />
        <h1 className="text-lg font-semibold">Kutilmagan xatolik yuz berdi</h1>
        <p className="text-sm text-muted">Sahifani qayta yuklab ko‘ring. Muammo takrorlansa, boshqa bo‘limga o‘ting.</p>
        {import.meta.env.DEV ? (
          <pre className="max-h-40 overflow-auto rounded-md bg-surface-2 p-2 text-left text-xs text-bad">{this.state.error.message}</pre>
        ) : null}
        <div className="flex justify-center gap-2">
          <Button onClick={() => window.location.reload()}>Qayta yuklash</Button>
          <Button variant="secondary" onClick={() => this.setState({ error: null })}>
            Yopish
          </Button>
        </div>
      </div>
    );
  }
}

import raw from './changelog.generated.json';

export type ChangeAction = 'added' | 'updated' | 'fixed' | 'removed';
export interface ChangeItem {
  id: string;
  /** Vaqt mintaqali ISO sana */
  at: string;
  action: ChangeAction;
  title: string;
  text: string;
  to?: string;
}

export const ACTION_LABEL: Record<ChangeAction, string> = { added: 'Qo‘shildi', updated: 'Yangilandi', fixed: 'Tuzatildi', removed: 'Olib tashlandi' };
export const ACTION_TONE: Record<ChangeAction, 'good' | 'accent' | 'warn' | 'bad'> = { added: 'good', updated: 'accent', fixed: 'warn', removed: 'bad' };

export const changelog = raw as ChangeItem[];

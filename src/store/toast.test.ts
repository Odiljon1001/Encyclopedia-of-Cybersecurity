import { describe, expect, it } from 'vitest';
import { toast, useToastStore } from './toast';

describe('toast store', () => {
  it('qo‘shadi, yopadi va 3 tadan ko‘pini saqlamaydi', () => {
    const id = toast.success('a');
    expect(useToastStore.getState().items).toHaveLength(1);
    useToastStore.getState().dismiss(id);
    expect(useToastStore.getState().items).toHaveLength(0);
    ['1', '2', '3', '4'].forEach((m) => toast.info(m));
    expect(useToastStore.getState().items.map((t) => t.message)).toEqual(['2', '3', '4']);
  });
});

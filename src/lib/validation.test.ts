import { describe, expect, it } from 'vitest';
import { composeFio, firstError, givenName, normalizeLogin, validateLogin, validateRegister } from './validation';

const valid = { familiya: 'Aliyev', ism: 'Vali', sharif: '', yonalish: 'Kiberxavfsizlik', kurs: '2', login: 'vali_01', password: 'Secret123' };

describe('validateRegister', () => {
  it('to‘g‘ri ma’lumotda xato yo‘q', () => expect(validateRegister(valid)).toEqual({}));
  it('familiya majburiy', () => expect(validateRegister({ ...valid, familiya: '' }).familiya).toBeDefined());
  it('ism majburiy', () => expect(validateRegister({ ...valid, ism: '' }).ism).toBeDefined());
  it('sharif ixtiyoriy', () => expect(validateRegister({ ...valid, sharif: '' }).sharif).toBeUndefined());
  it('ismda raqam bo‘lmasligi kerak', () => expect(validateRegister({ ...valid, ism: 'Ali 123' }).ism).toBeDefined());
  it('o‘zbekcha apostrofli ism qabul qilinadi', () => expect(validateRegister({ ...valid, familiya: 'Oxunov', ism: 'G‘ulom' }).ism).toBeUndefined());
  it('composeFio va givenName', () => {
    expect(composeFio({ familiya: 'Aliyev', ism: 'Vali', sharif: 'Karim o‘g‘li' })).toBe('Aliyev Vali Karim o‘g‘li');
    expect(givenName('Aliyev Vali Karim')).toBe('Vali');
    expect(givenName('Vali')).toBe('Vali');
  });
  it('login belgilari', () => {
    expect(validateRegister({ ...valid, login: 'a b' }).login).toBeDefined();
    expect(validateRegister({ ...valid, login: 'ab' }).login).toBeDefined();
    expect(validateRegister({ ...valid, login: '<script>' }).login).toBeDefined();
  });
  it('parol talablari', () => {
    expect(validateRegister({ ...valid, password: 'short1' }).password).toBeDefined();
    expect(validateRegister({ ...valid, password: 'onlyletters' }).password).toBeDefined();
    expect(validateRegister({ ...valid, password: '12345678' }).password).toBeDefined();
  });
  it('yo‘nalish va kurs majburiy', () => {
    const e = validateRegister({ ...valid, yonalish: '', kurs: '9' });
    expect(e.yonalish).toBeDefined();
    expect(e.kurs).toBeDefined();
  });
});

describe('boshqa', () => {
  it('validateLogin', () => {
    expect(Object.keys(validateLogin({ login: '', password: '' }))).toEqual(['login', 'password']);
    expect(validateLogin({ login: 'a', password: 'b' })).toEqual({});
  });
  it('normalizeLogin kichik harfga o‘tkazadi', () => expect(normalizeLogin('  VaLi ')).toBe('vali'));
  it('firstError', () => {
    expect(firstError({})).toBeNull();
    expect(firstError({ login: 'x' })).toEqual({ field: 'login', message: 'x' });
  });
});

import { describe, expect, it } from 'vitest';
import {
  caesar, curveB, dhExchange, ecAdd, ecMul, extendedGcd, factorize, hammingHex, isPrime, modInverse, modPow,
  parseBig, passwordEntropy, rsaPipeline, stegoDecode, stegoEncode, toHex, vigenere, xorBytes,
} from './cryptoMath';
import { shuffle } from './shuffle';

describe('modulli arifmetika', () => {
  it('modPow', () => {
    expect(modPow(4n, 13n, 497n)).toBe(445n);
    expect(modPow(5n, 0n, 7n)).toBe(1n);
    expect(modPow(-2n, 3n, 7n)).toBe(6n);
    expect(modPow(5n, 3n, 1n)).toBe(0n);
  });
  it('modPow noto‘g‘ri kirishni rad etadi', () => {
    expect(() => modPow(2n, 2n, 0n)).toThrow(RangeError);
    expect(() => modPow(2n, -1n, 5n)).toThrow(RangeError);
  });
  it('extendedGcd va modInverse', () => {
    const r = extendedGcd(240n, 46n);
    expect(r.gcd).toBe(2n);
    expect(240n * r.x + 46n * r.y).toBe(2n);
    expect(modInverse(17n, 3120n)).toBe(2753n);
    expect(modInverse(3n, 20n)).toBe(7n);
    expect(modInverse(6n, 9n)).toBeNull();
    expect(modInverse(3n, 1n)).toBeNull();
  });
  it('isPrime (Miller–Rabin)', () => {
    expect([2n, 3n, 61n, 53n, 7919n, 2n ** 61n - 1n].every(isPrime)).toBe(true);
    expect([0n, 1n, 4n, 3233n, 561n, 1105n, 2n ** 61n - 3n].some(isPrime)).toBe(false);
  });
  it('factorize', () => {
    expect(factorize(3233n)).toEqual([53n, 61n]);
    expect(factorize(360n)).toEqual([2n, 2n, 2n, 3n, 3n, 5n]);
    expect(factorize(97n)).toEqual([97n]);
    expect(factorize(1n)).toBeNull();
    expect(factorize(10n ** 13n)).toBeNull();
  });
  it('parseBig', () => {
    expect(parseBig(' 42 ')).toBe(42n);
    expect(parseBig('-7')).toBe(-7n);
    expect(parseBig('')).toBeNull();
    expect(parseBig('1.5')).toBeNull();
    expect(parseBig('1e5')).toBeNull();
    expect(parseBig('9'.repeat(41))).toBeNull();
  });
});

describe('klassik shifrlar va XOR', () => {
  it('Sezar', () => {
    expect(caesar('ATTACK', 3)).toBe('DWWDFN');
    expect(caesar('Abc xyz', 3)).toBe('Def abc');
    expect(caesar('abc', -1)).toBe('zab');
    expect(caesar(caesar('Hello, World', 11), -11)).toBe('Hello, World');
  });
  it('Vijiner', () => {
    expect(vigenere('ATTACKATDAWN', 'LEMON')).toBe('LXFOPVEFRNHR');
    expect(vigenere('LXFOPVEFRNHR', 'LEMON', true)).toBe('ATTACKATDAWN');
    expect(vigenere('Hello', '123')).toBe('Hello');
  });
  it('XOR qaytariladi', () => {
    const data = new TextEncoder().encode('AES-GCM');
    const key = new TextEncoder().encode('K1');
    expect(xorBytes(xorBytes(data, key), key)).toEqual(data);
    expect(toHex(new Uint8Array([0, 15, 255]))).toBe('000fff');
    expect(xorBytes(data, new Uint8Array())).toEqual(data);
  });
  it('Hamming', () => {
    expect(hammingHex('ff', '00')).toBe(8);
    expect(hammingHex('a', 'a')).toBe(0);
  });
});

describe('elliptik egri chiziq y²=x³+2x+2 mod 17, G=(5,1)', () => {
  const G = [5n, 1n] as const;
  it('nuqta amallari', () => {
    expect(ecMul(2n, G, 2n, 17n)).toEqual([6n, 3n]);
    expect(ecMul(3n, G, 2n, 17n)).toEqual([10n, 6n]);
    expect(ecMul(19n, G, 2n, 17n)).toBeNull();
    expect(ecAdd(null, G, 2n, 17n)).toEqual(G);
    expect(curveB(G, 2n, 17n)).toBe(2n);
  });
});

describe('RSA va DH', () => {
  it('RSA 61/53/17', () => {
    const r = rsaPipeline(61n, 53n, 17n, 65n, 42n);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value).toMatchObject({ n: 3233n, phi: 3120n, d: 2753n, cipher: 2790n, decrypted: 65n, valid: true });
    }
  });
  it.each([
    [60n, 53n, 17n, 65n, 42n],
    [61n, 61n, 17n, 65n, 42n],
    [61n, 53n, 17n, 3233n, 42n],
    [61n, 53n, 2n, 65n, 42n],
    [61n, 53n, 1n, 65n, 42n],
  ])('noto‘g‘ri kirish (%s %s %s %s %s)', (p, q, e, m, h) => {
    expect(rsaPipeline(p, q, e, m, h).ok).toBe(false);
  });
  it('Diffie–Hellman', () => {
    const r = dhExchange(23n, 5n, 6n, 15n);
    expect(r).toEqual({ A: 8n, B: 19n, alice: 2n, bob: 2n });
  });
});

describe('entropiya va steganografiya', () => {
  it('entropiya', () => {
    expect(passwordEntropy('').bits).toBe(0);
    expect(passwordEntropy('abc').pool).toBe(26);
    expect(passwordEntropy('123456').rating).toBe('weak');
    expect(passwordEntropy('Uzbekistan#2026!Cyber').rating).toBe('strong');
  });
  it('stego aylanishi', () => {
    const s = stegoEncode('Welcome', 'FLAG{ok} ўзб');
    expect(s).not.toBe('Welcome');
    expect(s.replace(/[\u200B\u200C]/g, '')).toBe('Welcome');
    expect(stegoDecode(s)).toBe('FLAG{ok} ўзб');
    expect(stegoDecode('oddiy matn')).toBe('');
  });
});

describe('shuffle', () => {
  it('elementlarni saqlaydi va asl massivni o‘zgartirmaydi', () => {
    const src = [1, 2, 3, 4, 5];
    const out = shuffle(src);
    expect([...out].sort()).toEqual(src);
    expect(src).toEqual([1, 2, 3, 4, 5]);
  });
  it('rng bilan aniq natija beradi', () => {
    expect(shuffle([1, 2, 3], () => 0)).toEqual([2, 3, 1]);
  });
});

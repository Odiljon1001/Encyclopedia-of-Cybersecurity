import type { ComponentType } from 'react';
import { A1Classic, A2Xor, A3Hash } from './classic';
import { A12Studio } from './studio';
import { A9Pki, A10Entropy, A11Stego } from './misc';
import { A4Modular, A5Primes, A6DiffieHellman, A7Rsa, A8Elliptic } from './number';

export const CALCULATORS: Record<string, ComponentType> = {
  A1: A1Classic,
  A2: A2Xor,
  A3: A3Hash,
  A4: A4Modular,
  A5: A5Primes,
  A6: A6DiffieHellman,
  A7: A7Rsa,
  A8: A8Elliptic,
  A9: A9Pki,
  A10: A10Entropy,
  A11: A11Stego,
  A12: A12Studio,
};

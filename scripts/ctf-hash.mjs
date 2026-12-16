// Yangi CTF vazifasi uchun hash: node scripts/ctf-hash.mjs <tuz (kamida 8 belgi)> "FLAG{...}"
import { createHash } from 'node:crypto';

const [salt, flag] = process.argv.slice(2);
if (!salt || salt.length < 8 || !flag) {
  console.error('Foydalanish: node scripts/ctf-hash.mjs <tuz, kamida 8 belgi> "FLAG{...}"');
  process.exit(1);
}
console.log(createHash('sha256').update(`${salt}:${flag}`).digest('hex'));

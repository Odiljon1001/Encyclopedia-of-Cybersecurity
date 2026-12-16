import { entries, labs } from './content';
import { CTF_CHALLENGES, ctfProgressId } from './ctf';
import { GAME_IDS } from './games';
import { CRYPTO_LABS, cryptoProgressId } from './cryptoLabs';
import { MODULE_TEST_IDS } from './paths';
import { scenarioProgressId, scenarios } from './scenarios';

/** Profil `labs` ro‘yxatida saqlanadigan OSI testi identifikatori */
export const OSI_QUIZ_ID = 'osi-quiz';
export const OSI_PASS_PERCENT = 70;

/** Jami amaliy topshiriqlar: vaziyatli mashqlar + kripto laboratoriyalar + hodisa stsenariylari + o‘yinlar + OSI testi */
export const TOTAL_PRACTICE = labs.length + CRYPTO_LABS.length + scenarios.length + GAME_IDS.length + CTF_CHALLENGES.length + MODULE_TEST_IDS.length + 1;

/** Import paytida qabul qilinadigan identifikatorlar: boshqa hech narsa profilga yozilmaydi. */
export const ALL_ENTRY_IDS: ReadonlySet<string> = new Set(entries.map((e) => e.id));
export const ALL_PRACTICE_IDS: ReadonlySet<string> = new Set([
  ...labs.map((l) => l.id),
  ...CRYPTO_LABS.map((l) => cryptoProgressId(l.id)),
  ...scenarios.map((s) => scenarioProgressId(s.id)),
  ...GAME_IDS,
  ...CTF_CHALLENGES.map((c) => ctfProgressId(c.id)),
  ...MODULE_TEST_IDS,
  OSI_QUIZ_ID,
]);

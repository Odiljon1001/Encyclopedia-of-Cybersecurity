/**
 * Yangi Node'da (undici) `new Request(url, { signal })` faqat Node'ning o‘z AbortSignal'ini qabul qiladi,
 * jsdom esa o‘zining AbortController/AbortSignal'ini beradi — react-router navigatsiyasi shu sabab
 * «Expected signal to be an instance of AbortSignal» xatosi bilan qulaydi (faqat test muhitida).
 *
 * Yechim: Request'ni o‘rab, `signal`ni HAR DOIM tashlab yuboramiz. Avvalgi variant signalni
 * `instanceof` bilan ajratishga urinardi, lekin undici o‘zining signalini global (jsdom) AbortController
 * orqali yaratishi mumkin, shuning uchun tekshiruv noto‘g‘ri ishlardi. Testlarda so‘rov bekor qilinmaydi.
 */
const NativeRequest = globalThis.Request;

if (typeof NativeRequest === 'function') {
  class SafeRequest extends NativeRequest {
    constructor(input: RequestInfo | URL, init?: RequestInit) {
      if (init && init.signal != null) {
        const { signal: _ignored, ...rest } = init;
        void _ignored;
        super(input, rest);
      } else {
        super(input, init);
      }
    }
  }

  Object.defineProperty(globalThis, 'Request', { value: SafeRequest, configurable: true, writable: true });
}

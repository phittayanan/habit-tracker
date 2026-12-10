// Opt-in test clock (ADR 0108, Issue #213). Load it with NODE_OPTIONS=--import=./test/fake-now.mjs and set FAKE_NOW
// to an ISO time; the Playwright runner and the test server it starts then run as if it were that time.
// It does nothing without FAKE_NOW. The browser keeps the real clock.
const value = process.env.FAKE_NOW;
if (value) {
  const target = Date.parse(value);
  if (Number.isNaN(target)) throw new Error(`FAKE_NOW is not a valid date: ${value}`);
  const Real = Date;
  const offset = target - Real.now();
  const now = () => Real.now() + offset;
  globalThis.Date = new Proxy(Real, {
    construct: (type, args, newTarget) => Reflect.construct(type, args.length ? args : [now()], newTarget),
    apply: () => new Real(now()).toString(),
    get: (type, key, receiver) => (key === 'now' ? now : Reflect.get(type, key, receiver)),
  });
}

import { planFixture, exactFixtureReceipt, fixtureConversationMatches } from './policy.mjs';

// In-memory fixture-only acceptance model. No dispatcher or transport exists.
// Acceptance and replay guards apply only to this one instance. A new instance
// with the same job ID can begin; it is NOT recovery evidence. Durable, cross-
// instance/process persistence and CAS are separate future work.
export class FixtureAcceptance {
  #plan;
  #state = 'NOT_SENT';
  #identity = null;
  #recording = false;
  constructor(input) {
    const p = planFixture(input);
    if (p.code !== 'FIXTURE_PLAN_READY') throw new Error('POLICY_REJECTED');
    this.#plan = p;
  }
  snapshot() {
    return Object.freeze({
      fixture: true, providerCalls: 0, jobId: this.#plan.jobId, profile: this.#plan.profile,
      state: this.#state, ...(this.#identity ? { conversationId: this.#identity.conversationId } : {})
    });
  }
  beginFixtureDispatch() {
    if (this.#state !== 'NOT_SENT') return false;
    this.#state = 'DISPATCH_STARTED';
    return true;
  }
  recordFixtureReceipt(receipt) {
    if (this.#state !== 'DISPATCH_STARTED') return this.snapshot();
    // Reflective inspection of a caller object can invoke synchronous Proxy
    // traps. Do not allow a nested receipt to change or overwrite identity.
    if (this.#recording) return this.markUnknown();
    this.#recording = true;
    try {
      // Copy once into plain data before validation. Getter/proxy failures are uncertainty,
      // never evidence that a fixture dispatch was not sent.
      const d = Object.getOwnPropertyDescriptors(receipt);
      const fields = ['fixture', 'status', 'jobId', 'profile', 'conversationId'];
      if (Reflect.ownKeys(d).length !== fields.length ||
          !fields.every(key => d[key] && 'value' in d[key] && d[key].enumerable)) return this.markUnknown();
      const copy = Object.fromEntries(fields.map(key => [key, d[key].value]));
      if (!exactFixtureReceipt(this.#plan, copy)) return this.markUnknown();
      if (this.#state !== 'DISPATCH_STARTED') return this.snapshot();
      this.#identity = Object.freeze({ jobId: copy.jobId, profile: copy.profile, conversationId: copy.conversationId });
      this.#state = 'ACCEPTED';
      return this.snapshot();
    } catch {
      return this.markUnknown();
    } finally {
      this.#recording = false;
    }
  }
  markUnknown() {
    if (this.#state === 'DISPATCH_STARTED') this.#state = 'UNKNOWN_ACCEPTANCE';
    return this.snapshot();
  }
  verifyExistingFixture(observed) {
    return this.#state === 'ACCEPTED' && fixtureConversationMatches(this.#identity, observed);
  }
}

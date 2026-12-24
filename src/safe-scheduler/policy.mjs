// Offline-only policy. No provider, auth, profile, environment or filesystem imports.
const fixtureId = (value, kind) =>
  typeof value === 'string' && new RegExp('^fixture-' + kind + '-[a-z0-9]{1,32}$').test(value);

// Snapshot only own enumerable data descriptors. Never re-read caller properties
// after validation: accessors, inherited values and drifting Proxy get traps are
// not a source of validated identity or output. All public entry points catch failures.
function recordSnapshot(value, keys) {
  if (value === null || typeof value !== 'object' || Object.getPrototypeOf(value) !== Object.prototype) return null;
  const descriptors = Object.getOwnPropertyDescriptors(value);
  if (Reflect.ownKeys(descriptors).length !== keys.length ||
      !keys.every(key => Object.hasOwn(descriptors, key) && Object.hasOwn(descriptors[key], 'value') && descriptors[key].enumerable)) return null;
  return Object.freeze(Object.fromEntries(keys.map(key => [key, descriptors[key].value])));
}
function arraySnapshot(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
  const descriptors = Object.getOwnPropertyDescriptors(value);
  const length = descriptors.length?.value;
  if (!Number.isSafeInteger(length) || length < 0 || length > 16 || Reflect.ownKeys(descriptors).length !== length + 1) return null;
  const strings = [];
  for (let i = 0; i < length; i++) {
    const d = descriptors[i];
    if (!Object.hasOwn(descriptors, String(i)) || !Object.hasOwn(d, 'value') || !d.enumerable || typeof d.value !== 'string') return null;
    strings.push(d.value);
  }
  return Object.freeze(strings);
}
const reply = (code, fields = {}) => Object.freeze({ code, mode: 'offline-fixture', providerCalls: 0, ...fields });
const denied = () => reply('POLICY_REJECTED');

export function planFixture(input) {
  try {
    const p = recordSnapshot(input, ['fixture', 'jobId', 'profile', 'backend', 'mode', 'execution', 'operation', 'budget', 'message']);
    if (!p || p.fixture !== true || p.backend !== 'headless' || p.mode !== 'work' ||
        p.execution !== 'cloud' || p.operation !== 'create-new' ||
        !fixtureId(p.jobId, 'job') || !fixtureId(p.profile, 'profile') ||
        p.message !== 'fixture: non-personal test') return denied();
    const b = recordSnapshot(p.budget, ['remaining', 'reserve', 'estimated']);
    if (!b || ![b.remaining, b.reserve, b.estimated].every(Number.isSafeInteger) ||
        b.remaining < 0 || b.reserve < 1 || b.estimated < 1 ||
        b.remaining - b.reserve < b.estimated) return reply('HOLD_BUDGET');
    // Only opaque fixture IDs; no body, raw account, or arbitrary diagnostic.
    return reply('FIXTURE_PLAN_READY', { jobId: p.jobId, profile: p.profile });
  } catch { return denied(); }
}

const conversationFields = ['jobId', 'profile', 'conversationId'];
const validIdentity = v => v !== null && fixtureId(v.jobId, 'job') &&
  fixtureId(v.profile, 'profile') && fixtureId(v.conversationId, 'conversation');

export function fixtureConversationMatches(expected, observed) {
  try {
    const e = recordSnapshot(expected, conversationFields);
    const o = recordSnapshot(observed, conversationFields);
    return validIdentity(e) && validIdentity(o) && conversationFields.every(key => e[key] === o[key]);
  } catch { return false; }
}

export function exactFixtureReceipt(plan, receipt) {
  try {
    const p = recordSnapshot(plan, ['code', 'mode', 'providerCalls', 'jobId', 'profile']);
    const r = recordSnapshot(receipt, ['fixture', 'jobId', 'profile', 'conversationId', 'status']);
    return p !== null && p.code === 'FIXTURE_PLAN_READY' && p.mode === 'offline-fixture' &&
      p.providerCalls === 0 && fixtureId(p.jobId, 'job') && fixtureId(p.profile, 'profile') &&
      validIdentity(r) && r.fixture === true && r.status === 'accepted' &&
      r.jobId === p.jobId && r.profile === p.profile;
  } catch { return false; }
}

export function commandDecision(args) {
  try {
    const a = arraySnapshot(args);
    if (!a) return denied();
    if (a.length === 1 && a[0] === 'help') return reply('OFFLINE_HELP');
    if (a.length === 2 && a[0] === 'plan' && a[1] === '--fixture') return reply('FIXTURE_COMMAND');
    if (['submit', 'send', 'resume', 'schedule', 'wait', 'cancel', 'upload', 'download', 'fixture-run'].includes(a[0])) return reply('HOLD_AUTHORIZATION');
    return denied();
  } catch { return denied(); }
}

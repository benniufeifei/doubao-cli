import test from 'node:test';
import assert from 'node:assert/strict';
import { planFixture, commandDecision, fixtureConversationMatches, exactFixtureReceipt } from '../src/safe-scheduler/policy.mjs';
import { FixtureAcceptance } from '../src/safe-scheduler/state.mjs';
const input = () => ({
  fixture: true, jobId: 'fixture-job-alpha', profile: 'fixture-profile-alpha',
  backend: 'headless', mode: 'work', execution: 'cloud', operation: 'create-new',
  budget: { remaining: 10, reserve: 3, estimated: 2 }, message: 'fixture: non-personal test'
});
const identity = () => ({ jobId: 'fixture-job-alpha', profile: 'fixture-profile-alpha', conversationId: 'fixture-conversation-alpha' });
const receipt = () => ({ fixture: true, status: 'accepted', ...identity() });

test('fixture-only plan omits body and budget details', () => {
  assert.deepEqual(planFixture(input()), {code:'FIXTURE_PLAN_READY',mode:'offline-fixture',providerCalls:0,jobId:'fixture-job-alpha',profile:'fixture-profile-alpha'});
});
for (const [key, value] of [
  ['fixture', false], ['backend', 'desktop'], ['mode', 'chat'], ['execution', 'local'],
  ['operation', 'resume'], ['profile', 'default'], ['jobId', 'real-job'], ['message', 'secret-canary']
]) test('rejects unsupported ' + key, () => assert.equal(planFixture({...input(), [key]:value}).code, 'POLICY_REJECTED'));
test('rejects omission, extra flags, inherited and accessors without reading them', () => {
  const a=input(); delete a.fixture;
  assert.equal(planFixture(a).code,'POLICY_REJECTED');
  assert.equal(planFixture({...input(),allowLive:true}).code,'POLICY_REJECTED');
  assert.equal(planFixture(Object.create(input())).code,'POLICY_REJECTED');
  const getter=input(); Object.defineProperty(getter,'jobId',{enumerable:true,get(){throw new Error('must not read');}});
  assert.equal(planFixture(getter).code,'POLICY_REJECTED');
});
test('budget uncertainty and reserve violation fail closed', () => {
  for(const budget of [null,{}, {remaining:10,reserve:10,estimated:1},{remaining:10,reserve:0,estimated:1},{remaining:10,reserve:1,estimated:NaN}])
    assert.equal(planFixture({...input(), budget}).code,'HOLD_BUDGET');
});
test('unknown operations and real writes never allowed', () => {
  for(const c of ['submit','send','resume','schedule','wait','cancel','upload','download','fixture-run'])
    assert.equal(commandDecision([c]).code,'HOLD_AUTHORIZATION');
  for(const a of [[],['plan'],['plan','--fixture','--local'],['unknown'],['help','extra']])
    assert.equal(commandDecision(a).code,'POLICY_REJECTED');
});
test('pre-dispatch and one-time transition', () => {
  const s=new FixtureAcceptance(input());
  assert.equal(s.snapshot().state,'NOT_SENT');
  assert.equal(s.recordFixtureReceipt(receipt()).state,'NOT_SENT');
  assert.equal(s.beginFixtureDispatch(), true);
  assert.equal(s.beginFixtureDispatch(), false);
  assert.equal(s.snapshot().state,'DISPATCH_STARTED');
});
test('timeout or malformed/wrong identity receipt locks unknown forever in instance', () => {
  for(const r of [null, '', {}, {...receipt(),jobId:'fixture-job-other'},{...receipt(),profile:'fixture-profile-other'},
    {...receipt(),conversationId:'real-id'}, {...receipt(),status:'draft'},{...receipt(),extra:'secret-canary'}]) {
    const s=new FixtureAcceptance(input()); s.beginFixtureDispatch();
    assert.equal(s.recordFixtureReceipt(r).state,'UNKNOWN_ACCEPTANCE');
    assert.equal(s.beginFixtureDispatch(),false);
    assert.equal(s.recordFixtureReceipt(receipt()).state,'UNKNOWN_ACCEPTANCE');
    assert.equal(s.verifyExistingFixture(identity()),false);
    assert.doesNotMatch(JSON.stringify(s.snapshot()),/secret-canary/);
  }
});
test('explicit unknown state remains unknown; no retry', () => {
  const s=new FixtureAcceptance(input()); s.beginFixtureDispatch();
  assert.equal(s.markUnknown().state,'UNKNOWN_ACCEPTANCE');
  assert.equal(s.beginFixtureDispatch(),false);
});
test('accepted fixture binds exact job, profile and conversation, rejects duplicate dispatch', () => {
  const s=new FixtureAcceptance(input()); s.beginFixtureDispatch();
  assert.equal(s.recordFixtureReceipt(receipt()).state,'ACCEPTED');
  assert.equal(s.beginFixtureDispatch(),false);
  assert.equal(s.verifyExistingFixture(identity()),true);
  assert.equal(s.verifyExistingFixture({...identity(),conversationId:'fixture-conversation-other'}),false);
  assert.equal(s.verifyExistingFixture({...identity(),jobId:'fixture-job-other'}),false);
  assert.equal(s.verifyExistingFixture({...identity(),profile:'fixture-profile-other'}),false);
  assert.equal(s.verifyExistingFixture({...identity(),extra:1}),false);
  assert.equal(s.recordFixtureReceipt({...receipt(),conversationId:'fixture-conversation-other'}).conversationId,'fixture-conversation-alpha');
  assert.equal(s.markUnknown().state,'ACCEPTED');
});
test('only exact explicit synthetic conversation ownership', () => {
  assert.equal(fixtureConversationMatches(identity(),identity()),true);
  assert.equal(fixtureConversationMatches(null,identity()),false);
  assert.equal(fixtureConversationMatches(identity(),{}),false);
});
test('throwing or accessor receipt marks unknown without exposing exception', () => {
  for (const r of [new Proxy({}, {ownKeys(){throw new Error('secret-canary');}}), {
    ...receipt(), get status(){throw new Error('secret-canary');}
  }]) {
    const s=new FixtureAcceptance(input()); s.beginFixtureDispatch();
    assert.equal(s.recordFixtureReceipt(r).state,'UNKNOWN_ACCEPTANCE');
    assert.equal(s.beginFixtureDispatch(),false);
    assert.doesNotMatch(JSON.stringify(s.snapshot()),/secret-canary/);
  }
});
test('unexpected policy or observation inspection error returns generic refusal', () => {
  const proxy=new Proxy({}, {getPrototypeOf(){throw new Error('secret-canary');}});
  assert.equal(planFixture(proxy).code,'POLICY_REJECTED');
  assert.equal(fixtureConversationMatches(identity(),proxy),false);
});
test('F1 plan validates and emits descriptor snapshot, never drifting proxy get values', () => {
  let reads=0;
  const p=new Proxy(input(), {get(t,key){if(key==='jobId'){reads++;return reads===1?'fixture-job-alpha':'secret-canary';} return t[key];}});
  const out=planFixture(p);
  assert.equal(out.code,'FIXTURE_PLAN_READY');
  assert.equal(out.jobId,'fixture-job-alpha');
  assert.equal(reads,0);
  assert.doesNotMatch(JSON.stringify(out),/secret-canary/);
  const invalid=new Proxy({...input(),jobId:'secret-canary'},{get(t,key){return key==='jobId'?'fixture-job-alpha':t[key];}});
  assert.equal(planFixture(invalid).code,'POLICY_REJECTED');
});
test('F1 nested budget uses its own validated descriptor snapshot', () => {
  const poisoned=new Proxy({remaining:2,reserve:3,estimated:2},{get(t,key){return key==='remaining'?100:t[key];}});
  assert.equal(planFixture({...input(),budget:poisoned}).code,'HOLD_BUDGET');
  const good=new Proxy(input().budget,{get(){throw new Error('secret-canary');}});
  assert.equal(planFixture({...input(),budget:good}).code,'FIXTURE_PLAN_READY');
});
test('F2 wrong descriptor job/profile/conversation cannot be masked by proxy get trap', () => {
  const s=new FixtureAcceptance(input()); s.beginFixtureDispatch(); s.recordFixtureReceipt(receipt());
  for(const [key,value] of [['jobId','fixture-job-wrong'],['profile','fixture-profile-wrong'],['conversationId','fixture-conversation-wrong']]){
    const other=new Proxy({...identity(),[key]:value},{get(t,k){return k===key?identity()[key]:t[k];}});
    assert.equal(fixtureConversationMatches(identity(),other),false);
    assert.equal(s.verifyExistingFixture(other),false);
  }
});
test('F3 command decisions use own array data only, suppress proxy and accessor errors', () => {
  for(const a of [
    new Proxy(['help'],{ownKeys(){throw new Error('secret-canary');}}),
    new Proxy(['help'],{getPrototypeOf(){throw new Error('secret-canary');}}),
    Object.defineProperty(['help'],0,{enumerable:true,get(){throw new Error('secret-canary');}}),
    Object.assign(['help'],{extra:true})
  ]) assert.deepEqual(commandDecision(a),{code:'POLICY_REJECTED',mode:'offline-fixture',providerCalls:0});
  const disguised=new Proxy(['send','--fixture'],{get(t,key){return key==='0'?'plan':t[key];}});
  assert.equal(commandDecision(disguised).code,'HOLD_AUTHORIZATION');
});
test('F4 receipt helper requires full plan snapshots and suppresses diagnostics', () => {
  const plan=planFixture(input());
  assert.equal(exactFixtureReceipt(plan,receipt()),true);
  assert.equal(exactFixtureReceipt({...plan,jobId:'fixture-job-wrong'},receipt()),false);
  const p=new Proxy({...plan,jobId:'fixture-job-wrong'},{get(t,k){return k==='jobId'?'fixture-job-alpha':t[k];}});
  assert.equal(exactFixtureReceipt(p,receipt()),false);
  const badPlan={...plan};Object.defineProperty(badPlan,'jobId',{enumerable:true,get(){throw new Error('secret-canary');}});
  assert.equal(exactFixtureReceipt(badPlan,receipt()),false);
  assert.equal(exactFixtureReceipt(new Proxy(plan,{ownKeys(){throw new Error('secret-canary');}}),receipt()),false);
  assert.equal(exactFixtureReceipt(plan,new Proxy({...receipt(),jobId:'fixture-job-wrong'},{get(t,k){return k==='jobId'?'fixture-job-alpha':t[k];}})),false);
});
test('F5 reflective receipt inspection cannot overwrite reentrant UNKNOWN', () => {
  const s=new FixtureAcceptance(input()); s.beginFixtureDispatch();
  const r=new Proxy(receipt(), {ownKeys(t){assert.equal(s.markUnknown().state,'UNKNOWN_ACCEPTANCE');return Reflect.ownKeys(t);}});
  assert.equal(s.recordFixtureReceipt(r).state,'UNKNOWN_ACCEPTANCE');
  assert.equal(s.recordFixtureReceipt(receipt()).state,'UNKNOWN_ACCEPTANCE');
  assert.equal(s.beginFixtureDispatch(),false);
  assert.equal(s.verifyExistingFixture(identity()),false);
  assert.equal('conversationId' in s.snapshot(),false);
});
test('F6 nested receipt is rejected; outer receipt cannot bind or overwrite identity', () => {
  const s=new FixtureAcceptance(input()); s.beginFixtureDispatch();
  const r=new Proxy({...receipt(),conversationId:'fixture-conversation-outer'},{
    ownKeys(t){
      const nested=s.recordFixtureReceipt(receipt());
      assert.equal(nested.state,'UNKNOWN_ACCEPTANCE');
      return Reflect.ownKeys(t);
    }
  });
  assert.equal(s.recordFixtureReceipt(r).state,'UNKNOWN_ACCEPTANCE');
  assert.equal('conversationId' in s.snapshot(),false);
  assert.equal(s.recordFixtureReceipt(receipt()).state,'UNKNOWN_ACCEPTANCE');
  assert.equal(s.beginFixtureDispatch(),false);
});
test('F7 documented boundary: one instance absorbs unknown; another is not durable recovery', () => {
  const original=new FixtureAcceptance(input());
  assert.equal(original.beginFixtureDispatch(),true);
  assert.equal(original.markUnknown().state,'UNKNOWN_ACCEPTANCE');
  assert.equal(original.beginFixtureDispatch(),false);
  const fresh=new FixtureAcceptance(input());
  assert.equal(fresh.snapshot().state,'NOT_SENT');
  assert.equal(fresh.beginFixtureDispatch(),true);
  assert.equal(original.snapshot().state,'UNKNOWN_ACCEPTANCE');
});

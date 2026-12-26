import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const cli = fileURLToPath(new URL('../src/safe-scheduler/cli.mjs',import.meta.url));
const base = dirname(cli);
function run(args) {
  const home = mkdtempSync(resolve(tmpdir(),'scheduler-fixture-'));
  try {
    const result = spawnSync(process.execPath, ['--permission','--allow-fs-read='+base, cli, ...args], {
      cwd:home, env:{ HOME:home, USERPROFILE:home, PATH:'' }, encoding:'utf8', timeout:5000,
    });
    assert.deepEqual(readdirSync(home),[]);
    assert.equal(result.error,undefined);
    assert.equal(result.stderr,'');
    assert.doesNotMatch(result.stdout,/secret-canary/);
    return {status:result.status,...JSON.parse(result.stdout)};
  } finally { rmSync(home,{recursive:true,force:true}); }
}
test('only explicit fixed fixture plan is executable', () => {
  const res=run(['plan','--fixture']); assert.equal(res.status,0);
  assert.equal(res.code,'FIXTURE_PLAN_READY'); assert.equal(res.providerCalls,0);
});
test('help does not enter legacy CLI or access account', () => {
  const res=run(['help']); assert.equal(res.status,0);
  assert.equal(res.code,'OFFLINE_HELP'); assert.equal(res.providerCalls,0);
});
test('direct CLI rejects real/unknown entry and extra flags without echo', () => {
  for(const args of [[],['send','secret-canary'],['resume','secret-canary'],['plan','--fixture','--local','secret-canary'],['unknown','secret-canary']]){
    const res=run(args); assert.equal(res.status,2); assert.equal(res.providerCalls,0);
    assert.ok(['HOLD_AUTHORIZATION','POLICY_REJECTED'].includes(res.code));
  }
});

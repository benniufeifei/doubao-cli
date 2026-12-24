// Direct offline entry; never imports the legacy CLI or reads account state.
import { commandDecision, planFixture } from './policy.mjs';
const decision = commandDecision(process.argv.slice(2));
let result = decision;
if (decision.code === 'FIXTURE_COMMAND') {
  result = planFixture({
    fixture: true, jobId: 'fixture-job-example', profile: 'fixture-profile-example',
    backend: 'headless', mode: 'work', execution: 'cloud', operation: 'create-new',
    budget: { remaining: 10, reserve: 2, estimated: 1 }, message: 'fixture: non-personal test'
  });
} else if (decision.code === 'OFFLINE_HELP') {
  result = { ...decision, commands: ['help', 'plan --fixture'] };
}
console.log(JSON.stringify(result));
if (!['OFFLINE_HELP', 'FIXTURE_PLAN_READY'].includes(result.code)) process.exitCode = 2;

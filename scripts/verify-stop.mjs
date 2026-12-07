import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const event = JSON.parse(readFileSync(0, 'utf8'));
const result = spawnSync(process.execPath, [process.env.npm_execpath, 'run', 'verify'], {
  encoding: 'utf8',
  maxBuffer: 16 * 1024 * 1024
});

let response = {};
if (result.status !== 0) {
  const output = [result.stdout, result.stderr, result.error?.message].filter(Boolean).join('\n');
  const summary = 'npm run verify failed.\n' + output.trim().slice(-3500);
  response = event.stop_hook_active
    ? { systemMessage: summary }
    : {
        decision: 'block',
        reason:
          summary +
          '\nDiagnose the failure, fix task-related regressions and rerun verification. Report any unresolved failures.'
      };
}
console.log(JSON.stringify(response));

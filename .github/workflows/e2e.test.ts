// The iOS E2E job retries Maestro once, so a crash that only happens on the
// first attempt ends in a green job. These pin the steps that keep its evidence:
// without them the workflow still passes, and the crash is simply gone.
import * as fs from 'fs';
import * as path from 'path';

const E2E = fs.readFileSync(path.join(__dirname, 'e2e.yml'), 'utf8').replace(/\r\n/gu, '\n');
const IOS_JOB = E2E.slice(E2E.indexOf('\n  e2e-ios:\n'), E2E.indexOf('\n  e2e-android:\n'));

/** The step called `name`, up to the next step. */
const step = (name: string): string => {
  const start = IOS_JOB.indexOf(`- name: ${name}\n`);
  expect(start).toBeGreaterThan(-1);
  const rest = IOS_JOB.slice(start + 1);
  const next = rest.indexOf('\n      - name: ');
  return next === -1 ? rest : rest.slice(0, next);
};

describe('the iOS E2E job keeps the evidence of a failed attempt', () => {
  it('collects crash reports, Maestro output and the simulator log after each one', () => {
    const run = step('Run Maestro E2E flows');
    const afterFailure = run.slice(run.indexOf('code=$?'), run.indexOf('done\n'));

    expect(afterFailure).toContain('/tmp/ios-crash-reports/attempt-$i');
    expect(afterFailure).toContain('Library/Logs/DiagnosticReports/*.ips');
    expect(afterFailure).toContain('.maestro/tests');
    expect(afterFailure).toContain('log show');
  });

  it('uploads them even when the retry turned the job green', () => {
    const upload = step('Upload iOS crash reports from failed attempts');

    expect(upload).toContain('if: always()');
    expect(upload).toContain('path: /tmp/ios-crash-reports/');
    expect(upload).toContain('if-no-files-found: ignore');
  });

  it('keeps the Expo token away from the step whose logs are uploaded', () => {
    expect(step('Run Maestro E2E flows')).toContain("EXPO_TOKEN: ''");
  });
});

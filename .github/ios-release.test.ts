// scripts/ios-release.sh only runs on the owner's Mac, so CI never executes it.
// These pin what would fail silently or cost money if the script were edited.
import * as fs from 'fs';
import * as path from 'path';

const SCRIPT = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'ios-release.sh'), 'utf8');
const COMMANDS = SCRIPT.split('\n')
  .filter((line) => !line.trim().startsWith('#'))
  .join('\n');

describe('the iOS release script', () => {
  it('is what `pnpm ios:release` runs', () => {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'),
    ) as { scripts: Record<string, string> };

    expect(manifest.scripts['ios:release']).toBe('bash scripts/ios-release.sh');
  });

  it('sets the build number after prebuild, which would otherwise reset it', () => {
    const prebuild = COMMANDS.indexOf('expo prebuild --platform ios --clean');
    const setBuild = COMMANDS.indexOf('Set :CFBundleVersion');

    expect(prebuild).toBeGreaterThan(-1);
    expect(setBuild).toBeGreaterThan(prebuild);
  });

  it('counts up from 54 and records the number only once it is set', () => {
    expect(COMMANDS).toContain('local counter=.ios-build-number last=54');
    expect(COMMANDS).toContain('local build="${1:-$((10#$last + 1))}"');
    expect(COMMANDS.indexOf('echo "$build" >"$counter"')).toBeGreaterThan(
      COMMANDS.indexOf('Set :CFBundleVersion'),
    );
  });

  it('keeps its counter out of git, or the next run would stop on local changes', () => {
    const ignored = fs.readFileSync(path.join(__dirname, '..', '.gitignore'), 'utf8');

    expect(ignored.split(/\r?\n/u)).toContain('.ios-build-number');
  });

  it('builds what is released, from main, without rewriting history', () => {
    expect(COMMANDS).toContain('git checkout main');
    expect(COMMANDS).toContain('git pull --ff-only');
  });

  it('uses Xcode 27.3 unless DEVELOPER_DIR names another, leaving the default alone', () => {
    expect(COMMANDS).toContain(
      'export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode-27.3.app/Contents/Developer}"',
    );
    expect(COMMANDS).not.toContain('xcode-select');
  });

  it('opens the workspace in that Xcode, not whichever macOS picks', () => {
    expect(COMMANDS).toContain('local xcode=${DEVELOPER_DIR%/Contents/Developer}');
    expect(COMMANDS).toContain('open -a "$xcode" ios/Miroji.xcworkspace');
    expect(COMMANDS).not.toMatch(/\bopen ios\//u);
  });

  it('stops Xcode 27 or later on a main without scene support, before building', () => {
    const check = COMMANDS.indexOf(
      `((major < 27)) || grep -q '"enableSceneSupport": true' app.json`,
    );

    expect(check).toBeGreaterThan(COMMANDS.indexOf('git pull --ff-only'));
    expect(check).toBeLessThan(COMMANDS.indexOf('expo prebuild'));
  });

  it('never starts an EAS build', () => {
    expect(COMMANDS).not.toMatch(/\beas(-cli)?\b/u);
  });

  it('has Unix line endings, which bash on the Mac needs', () => {
    expect(SCRIPT).not.toContain('\r');
  });
});

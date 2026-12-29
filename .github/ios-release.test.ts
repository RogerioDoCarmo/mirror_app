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

  it('builds what is released, from main, without rewriting history', () => {
    expect(COMMANDS).toContain('git checkout main');
    expect(COMMANDS).toContain('git pull --ff-only');
  });

  it('opens the workspace in the selected Xcode, not whichever macOS picks', () => {
    expect(COMMANDS).toContain('developer_dir=$(xcode-select -p)');
    expect(COMMANDS).toContain('xcode=${developer_dir%/Contents/Developer}');
    expect(COMMANDS).toContain('open -a "$xcode" ios/Miroji.xcworkspace');
    expect(COMMANDS).not.toMatch(/\bopen ios\//u);
  });

  it('stops on Xcode 27 or later before it changes anything', () => {
    const check = COMMANDS.indexOf('((BASH_REMATCH[1] < 27))');

    expect(check).toBeGreaterThan(-1);
    expect(check).toBeLessThan(COMMANDS.indexOf('git checkout main'));
  });

  it('never starts an EAS build', () => {
    expect(COMMANDS).not.toMatch(/\beas(-cli)?\b/u);
  });

  it('has Unix line endings, which bash on the Mac needs', () => {
    expect(SCRIPT).not.toContain('\r');
  });
});

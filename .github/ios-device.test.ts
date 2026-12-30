// scripts/ios-device.sh only runs on the owner's Mac, so CI never executes it.
// These pin what would fail on the phone, or cost money, if the script were edited.
import * as fs from 'fs';
import * as path from 'path';

const read = (...parts: string[]) => fs.readFileSync(path.join(__dirname, '..', ...parts), 'utf8');

const SCRIPT = read('scripts', 'ios-device.sh');
const COMMANDS = SCRIPT.split('\n')
  .filter((line) => !line.trim().startsWith('#'))
  .join('\n');

describe('the iPhone install script', () => {
  it('is what `pnpm ios:device` runs', () => {
    const manifest = JSON.parse(read('package.json')) as { scripts: Record<string, string> };

    expect(manifest.scripts['ios:device']).toBe('bash scripts/ios-device.sh');
  });

  it('picks Xcode 27 for its own commands without changing the default Xcode', () => {
    expect(COMMANDS).toContain('/Applications/Xcode-27.3.app/Contents/Developer');
    expect(COMMANDS).toContain('((BASH_REMATCH[1] >= 27))');
    expect(COMMANDS).not.toContain('xcode-select -s');
  });

  it('refuses a branch without scene support, which would not launch', () => {
    const check = COMMANDS.indexOf(`grep -q '"enableSceneSupport": true' app.json`);

    expect(check).toBeGreaterThan(COMMANDS.indexOf('git pull --ff-only'));
    expect(check).toBeLessThan(COMMANDS.indexOf('expo prebuild'));
  });

  it('looks for the setting exactly as app.json writes it', () => {
    expect(read('app.json')).toContain('"enableSceneSupport": true');
  });

  it('installs a release build on the connected phone', () => {
    expect(COMMANDS).toContain('expo run:ios --device --configuration Release --no-bundler');
  });

  it('never starts an EAS build', () => {
    expect(COMMANDS).not.toMatch(/\beas(-cli)?\b/u);
  });

  it('has Unix line endings, which bash on the Mac needs', () => {
    expect(SCRIPT).not.toContain('\r');
  });
});

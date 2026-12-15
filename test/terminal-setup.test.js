const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');

function tempDirectory(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'sunnyside terminal '));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  return directory;
}

function setup(configHome, ...args) {
  return spawnSync(process.execPath, [path.join(root, 'scripts/terminal-setup.js'), ...args], {
    encoding: 'utf8',
    env: { ...process.env, XDG_CONFIG_HOME: configHome },
  });
}

test('terminal setup previews and installs alongside existing configs', (t) => {
  const configHome = path.join(tempDirectory(t), 'config');
  assert.equal(setup(configHome).status, 0);
  assert.ok(!fs.existsSync(configHome));

  const ghostty = path.join(configHome, 'ghostty');
  fs.mkdirSync(ghostty, { recursive: true });
  fs.writeFileSync(path.join(ghostty, 'config'), 'font-size = 13\n');
  fs.writeFileSync(path.join(configHome, 'starship.toml'), 'add_newline = true\n');

  const install = setup(configHome, '--apply');
  assert.equal(install.status, 0, install.stderr);
  for (const theme of ['Sunnyside Light', 'Sunnyside Dark']) {
    assert.deepEqual(fs.readFileSync(path.join(ghostty, 'themes', theme)),
      fs.readFileSync(path.join(root, 'ghostty', theme)));
  }
  assert.deepEqual(fs.readFileSync(path.join(configHome, 'starship-sunnyside.toml')),
    fs.readFileSync(path.join(root, 'starship', 'starship-sunnyside.toml')));
  assert.equal(fs.readFileSync(path.join(ghostty, 'config'), 'utf8'), 'font-size = 13\n');
  assert.equal(fs.readFileSync(path.join(configHome, 'starship.toml'), 'utf8'), 'add_newline = true\n');

  const repeat = setup(configHome, '--apply');
  assert.equal(repeat.status, 0, repeat.stderr);
  assert.equal(repeat.stdout.match(/Already installed/g)?.length, 3);
});

test('a conflicting preset stops the setup before it copies any files', (t) => {
  const configHome = tempDirectory(t);
  const preset = path.join(configHome, 'starship-sunnyside.toml');
  fs.writeFileSync(preset, 'add_newline = true\n');

  const install = setup(configHome, '--apply');
  assert.equal(install.status, 1);
  assert.match(install.stderr, /Destination already exists/);
  assert.equal(fs.readFileSync(preset, 'utf8'), 'add_newline = true\n');
  assert.ok(!fs.existsSync(path.join(configHome, 'ghostty')));
});

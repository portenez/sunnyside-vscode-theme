const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const args = process.argv.slice(2);
const apply = args.length === 1 && args[0] === '--apply';
if (args.length && !apply) {
  console.error('Usage: node scripts/terminal-setup.js [--apply]');
  process.exit(1);
}

const root = path.resolve(__dirname, '..');
const configHome = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config');
if (!path.isAbsolute(configHome)) {
  console.error('XDG_CONFIG_HOME must be an absolute path.');
  process.exit(1);
}

const files = [
  ['ghostty/Sunnyside Light', 'ghostty/themes/Sunnyside Light'],
  ['ghostty/Sunnyside Dark', 'ghostty/themes/Sunnyside Dark'],
  ['starship/starship-sunnyside.toml', 'starship-sunnyside.toml'],
];
const pending = [];
const conflicts = [];

for (const [input, output] of files) {
  const source = path.join(root, input);
  const destination = path.join(configHome, output);
  const content = fs.readFileSync(source);

  if (!fs.lstatSync(destination, { throwIfNoEntry: false })) {
    pending.push({ source, destination });
  } else if (fs.statSync(destination, { throwIfNoEntry: false })?.isFile()
    && fs.readFileSync(destination).equals(content)) {
    console.log(`Already installed ${destination}`);
  } else {
    conflicts.push(destination);
  }
}

if (conflicts.length) {
  for (const destination of conflicts) console.error(`Destination already exists: ${destination}`);
  console.error('Review or move the conflicting files before installing.');
  process.exit(1);
}

for (const { destination } of pending) console.log(`${apply ? 'Install' : 'Would install'} ${destination}`);

if (apply) {
  for (const { source, destination } of pending) {
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(source, destination, fs.constants.COPYFILE_EXCL);
  }
} else {
  console.log('Preview only. Run make terminal-setup APPLY=1 to install.');
}

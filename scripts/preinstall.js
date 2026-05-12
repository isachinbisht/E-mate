import fs from 'fs';
import path from 'path';

// Remove lockfiles if they exist
['package-lock.json', 'yarn.lock'].forEach(file => {
  const filePath = path.join(process.cwd(), file);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
      console.log(`Removed ${file}`);
    } catch (err) {
      console.error(`Could not remove ${file}: ${err.message}`);
    }
  }
});

// Check if using pnpm
// On Windows, npm_config_user_agent might be missing, but npm_execpath usually contains pnpm
const agent = process.env.npm_config_user_agent || '';
const execPath = process.env.npm_execpath || '';

if (!agent.startsWith('pnpm/') && !execPath.includes('pnpm')) {
  console.error('\x1b[31m%s\x1b[0m', 'Use pnpm instead of npm or yarn');
  process.exit(1);
}

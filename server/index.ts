import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🐍 Starting Python Flask application...');

// Run Python Flask app
const pythonProcess = spawn('python', ['app.py'], {
  cwd: path.join(__dirname, '..'),
  stdio: 'inherit',
  env: { ...process.env }
});

pythonProcess.on('error', (error) => {
  console.error('❌ Failed to start Python process:', error);
  process.exit(1);
});

pythonProcess.on('exit', (code) => {
  console.log(`Python process exited with code ${code}`);
  process.exit(code || 0);
});

process.on('SIGTERM', () => {
  pythonProcess.kill('SIGTERM');
});

process.on('SIGINT', () => {
  pythonProcess.kill('SIGINT');
});

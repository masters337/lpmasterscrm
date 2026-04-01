const { spawn } = require('child_process');

const p = spawn('npx', ['vercel', 'env', 'add', 'BOT_WEBHOOK_URL', 'production'], { stdio: ['pipe', 'pipe', 'pipe'] });

p.stdout.on('data', data => {
  const output = data.toString();
  console.log(output);
  if (output.includes('What’s the value of BOT_WEBHOOK_URL?')) {
    p.stdin.write('https://sheetdb.io/api/v1/abds52vufyflh\n');
  } else if (output.includes('Mark as sensitive?')) {
    p.stdin.write('N\n');
  }
});

p.stderr.on('data', data => console.error(data.toString()));
p.on('close', code => console.log('Exit code', code));

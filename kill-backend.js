const { execSync } = require('child_process');
try {
  const out = execSync('netstat -ano', { encoding: 'utf8', windowsHide: true });
  const lines = out.split('\n').filter(l => l.includes(':3002') && l.includes('LISTENING'));
  if (lines.length === 0) { console.log('No process on 3002'); process.exit(0); }
  lines.forEach(l => {
    const pid = l.trim().split(/\s+/).pop();
    console.log('Killing PID:', pid);
    try {
      execSync(`taskkill /F /PID ${pid}`, { windowsHide: true });
      console.log('Killed!');
    } catch(e) { console.log('Kill failed:', e.message.split('\n')[0]); }
  });
} catch(e) { console.log('Error:', e.message.split('\n')[0]); }

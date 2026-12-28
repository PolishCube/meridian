const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css',
  '.webmanifest':'application/manifest+json','.webp':'image/webp','.svg':'image/svg+xml',
  '.png':'image/png','.wav':'audio/wav','.mp3':'audio/mpeg'};

// Use the same subdirectory as the deployment on GitHub Pages.
module.exports = () => http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (['/', '/meridian'].includes(url.pathname)) {
    res.writeHead(302, {Location:'/meridian/'}).end();
    return;
  }
  const base = '/meridian/';
  const name = url.pathname.slice(base.length) + (url.pathname.endsWith('/') ? 'index.html' : '');
  const file = path.resolve(root, name);
  const type = types[path.extname(file)];
  if (!url.pathname.startsWith(base) || !file.startsWith(root + path.sep) ||
      !type || !fs.statSync(file, {throwIfNoEntry:false})?.isFile()) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, {'Content-Type':type, 'Cache-Control':'no-cache'});
  fs.createReadStream(file).pipe(res);
});

if (require.main === module) {
  const server = module.exports();
  server.listen(8080, '127.0.0.1', () => {
    const url = 'http://127.0.0.1:8080/meridian/';
    console.log('Open ' + url);
    if (process.platform === 'win32' && process.argv.includes('--open')) {
      require('node:child_process').execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url],
        {windowsHide:true}, error => { if (error) console.log('Open the link above in your browser.'); });
    }
  });
}

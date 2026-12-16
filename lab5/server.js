import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const types = { html:'text/html', css:'text/css', js:'text/javascript', txt:'text/plain',json:'application/json' };
export const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const file = path === '/' ? 'index.html' : path.slice(1);
  if (!/^(index\.html|style\.css|results\.json|examples\/\w+\.txt|js\/(?:\w+\/)*\w+\.js)$/.test(file)) {
    return res.writeHead(404).end();
  }
  try {
    const content = await readFile(new URL(file, import.meta.url));
    res.writeHead(200, { 'Content-Type': types[file.split('.').pop()]+'; charset=utf-8' });
    res.end(content);
  } catch {
    res.writeHead(404).end();
  }
});
const port = Number(process.env.PORT || 8005);
const host = process.env.PORT ? '127.0.0.1' : '127.0.0.1';
server.listen(port, host, () => console.log(`http://${host}:${server.address().port}/`));

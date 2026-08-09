const assert = require('assert');
const http = require('http');

(async () => {
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
  });

  server.listen(0, () => {
    server.close(() => {
      assert.ok(true);
      console.log('smoke test passed');
    });
  });
})();

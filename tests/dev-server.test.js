import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { request } from 'node:http';
import test from 'node:test';

function requestServer(server, path) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    const req = request(
      {
        host: '127.0.0.1',
        port: address.port,
        path
      },
      (response) => {
        response.resume();
        response.on('end', () => resolve(response));
      }
    );

    req.on('error', reject);
    req.end();
  });
}

test('importing dev-server does not start a listening server', async () => {
  const child = spawn(process.execPath, ['--input-type=module', '-e', "await import('./src/dev-server.js')"], {
    cwd: process.cwd(),
    stdio: 'ignore'
  });

  const exitCode = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      child.kill();
      reject(new Error('importing dev-server kept the process alive'));
    }, 500);

    child.on('exit', (code) => {
      clearTimeout(timeout);
      resolve(code);
    });
  });

  assert.equal(exitCode, 0);
});

test('malformed percent encoding returns a controlled bad request response', async () => {
  const { createDevServer } = await import(`../src/dev-server.js?test=${Date.now()}-${Math.random()}`);
  const server = createDevServer();

  server.listen(0, '127.0.0.1');
  await once(server, 'listening');

  try {
    const response = await requestServer(server, '/%ZZ');

    assert.equal(response.statusCode, 400);
  } finally {
    server.close();
  }
});

test('path traversal remains forbidden', async () => {
  const { resolveRequestPath } = await import(`../src/dev-server.js?test=${Date.now()}-${Math.random()}`);

  assert.equal(resolveRequestPath('/..%2fpackage.json'), null);
});

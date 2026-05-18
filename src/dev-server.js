import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = 4173;
const root = path.resolve(process.cwd());
const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8']
]);

class BadRequestError extends Error {
  constructor(message) {
    super(message);
    this.name = 'BadRequestError';
  }
}

function resolveRequestPath(url = '/', rootDir = root) {
  const { pathname } = new URL(url, 'http://localhost');
  const requestedPath = pathname === '/' ? '/index.html' : pathname;
  let decodedPath;

  try {
    decodedPath = decodeURIComponent(requestedPath);
  } catch (error) {
    if (error instanceof URIError) {
      throw new BadRequestError('Malformed request path');
    }

    throw error;
  }

  const resolvedRoot = path.resolve(rootDir);
  const filePath = path.normalize(path.join(resolvedRoot, decodedPath));

  if (filePath !== resolvedRoot && !filePath.startsWith(`${resolvedRoot}${path.sep}`)) {
    return null;
  }

  return filePath;
}

function sendNotFound(response) {
  response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
  response.end('Not found');
}

function sendForbidden(response) {
  response.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
  response.end('Forbidden');
}

function sendBadRequest(response) {
  response.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' });
  response.end('Bad request');
}

function createDevServer(options = {}) {
  const rootDir = options.rootDir ?? root;

  return createServer(async (request, response) => {
    try {
      const filePath = resolveRequestPath(request.url, rootDir);

      if (filePath === null) {
        sendForbidden(response);
        return;
      }

      const fileStat = await stat(filePath);

      if (!fileStat.isFile()) {
        sendNotFound(response);
        return;
      }

      const contentType = contentTypes.get(path.extname(filePath)) ?? 'application/octet-stream';
      response.writeHead(200, { 'content-type': contentType });
      createReadStream(filePath).pipe(response);
    } catch (error) {
      if (error instanceof BadRequestError) {
        sendBadRequest(response);
        return;
      }

      sendNotFound(response);
    }
  });
}

if (fileURLToPath(import.meta.url) === path.resolve(process.argv[1] ?? '')) {
  createDevServer().listen(PORT, () => {
    console.log(`Pixel Platformer running at http://localhost:${PORT}`);
  });
}

export { BadRequestError, createDevServer, resolveRequestPath };

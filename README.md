# @hostedenv/lib_node-server

Fastify bootstrap for Hostedenv Node services.

Prefer Fastify directly for new services unless you need this shared wrapper.

## Install

This package is published to GitHub Packages:

```bash
npm install @hostedenv/lib_node-server --registry=https://npm.pkg.github.com
```

## Usage

```ts
import { ServerFactory } from '@hostedenv/lib_node-server';

const server = ServerFactory.create({
  appName: 'example',
  appVersion: '0.1.0',
  environment: 'local',
  host: '127.0.0.1',
  port: 3000,
});
```

`ServerFactory.create` is the supported constructor. CORS stays disabled unless configured. When `cors: true`, origins are not opened to `*`. Redirects must be same-origin relative paths. TRACE is disabled.

## License

MIT. See [LICENSE](LICENSE).

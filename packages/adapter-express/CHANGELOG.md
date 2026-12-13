## [0.3.3](https://github.com/magne4000/universal-middleware/compare/express-v0.3.2...express-v0.3.3) (2024-12-09)

## 0.6.3

### Patch Changes

- 88505d6: A request body over 1 MiB read by a middleware with a body method or `request.clone()` now reaches the next Express handler whole. A body streamed directly from `request.body` past 1 MiB is still not handed back.
- Updated dependencies [b694858]
  - @universal-middleware/core@0.7.3

## 0.6.2

### Patch Changes

- bab449e: A warning is logged once per process when a universal middleware read more than 1 MiB of the request body, which the next Express handler then gets empty or cut short.
- 5d56da4: `connectToWeb()`: when the client leaves mid-upload, the request body the app reads fails with `ECONNRESET`, as on Node's server, instead of ending as if it were complete. As on Node's server too, that error, like a failure of the request's body stream, is only emitted to `error` listeners.
- a7066b2: `connectToWeb()` no longer leaves a response hanging when it fails: `res.destroy(error)`, which `pipeline()` calls when its source fails, and `next(error)` after the response started fail the `Response` body with the error, and a response destroyed before it started rejects with it. `createServerResponse()`'s `onReadable` takes an `onError` callback for the latter.
- db56c37: `connectToWeb()`: the first `res.write()` or `res.end()` goes through `res.writeHead()`, as on Node's server, so `on-headers` hooks run (`express-session` and `cookie-session` set their cookie, morgan logs `:response-time`), and `res.headersSent` turns `true`.

## 0.6.1

### Patch Changes

- aab848a: `connectToWeb()` aborts the handler's `request.signal` when the client disconnects, also when the server passes Node's request along (srvx on Node), and no longer aborts it once the response completed.
- f663733: A response function can change the headers of a Response that has immutable headers. A route that returned `Response.redirect()` or a `fetch()` response answered 500 `TypeError: immutable` as soon as a response function set or deleted a header, and so did a response function that changed the headers after an earlier one returned such a Response. A response function now gets a copy with the same status, headers and body, with `apply()`, with `pipe()` and with middlewares registered one by one. Express and Fastify already copied a route's Response: there, only the second case failed.
  
  `withMutableHeaders(response)` is exported for adapters: it returns that copy when the headers are immutable, else the Response itself, as it does for `Response.error()`.
- Updated dependencies [f663733]
- Updated dependencies [b4dfd06]
  - @universal-middleware/core@0.7.2

## 0.6.0

### Minor Changes

- 2f40695: With `apply()`, a middleware with a positive `order` runs once a `Response` exists:
  
  - It also runs when an earlier middleware answered: a compression middleware at `MiddlewareOrder.RESPONSE_COMPRESSION` now compresses what `sirv()` serves.
  - It runs after the handler, no longer before it: a context it returns no longer reaches the handler. Give a middleware that must run before the handler a negative `order`, or `runs: "until-response"`.
- 2f40695: With `apply()`, a middleware with a positive `order` (or `runs: "after-response"`) that returns a `Response` fails the request with a `TypeError` naming it. It used to answer on Hono, Express, Fastify, h3, Elysia and HatTip, and was ignored on srvx and Cloudflare. A cache that answers hits needs a negative `order`, such as `MiddlewareOrder.CACHING`.
- 2f40695: `enhance()` takes a `runs` option, and `apply()` follows it the same way on every adapter:
  
  - `"until-response"`, the default for an `order` of 0 or less (or none): at its place in the list, and not once a middleware answered with a `Response`.
  - `"after-response"`, the default for a positive `order`: once a `Response` exists, after the handler or right after an earlier middleware answered. It acts through a response function.
  - `"always"`: at its place in the list, whether a `Response` exists or not. The first `Response` answers, a later one is ignored.
  
  Every response function of the list applies to the answer, in order. Each middleware is still registered with the server as its own middleware.

### Patch Changes

- Updated dependencies [2f40695]
- Updated dependencies [2f40695]
- Updated dependencies [2f40695]
- Updated dependencies [2f40695]
- Updated dependencies [4685d38]
- Updated dependencies [2f40695]
- Updated dependencies [85573be]
- Updated dependencies [85573be]
- Updated dependencies [85573be]
  - @universal-middleware/core@0.7.0
  - @universal-middleware/node@0.2.9

## 0.5.3

### Patch Changes

- c7e1579: `apply(app, middlewares, options)` passes `options` (`origin`, `trustProxy`) to every middleware and handler it adapts.
- c7e1579: `connectToWeb` keeps the status message of the app's response, and the repeated headers of a `res.writeHead()` flat `[name, value, …]` list: the status text was dropped, and the list gave headers named `0`, `1`, ….
- 956083e: A universal handler placed after a body parser such as `express.json()` reads the parsed body when a universal middleware before the parser left the body unread. It read an empty body.
- 956083e: The `Request` the Express adapter makes again once a universal middleware has read the body reuses the abort signal of the first one, instead of adding a `close` listener to the response each time: 11 middlewares that read the body raised a `MaxListenersExceededWarning`.
- 956083e: The body of the Response a response function returns is read only as fast as the client takes it, and is cancelled when the client leaves or when the request is a `HEAD`. An endless body (Server-Sent Events, a proxied stream) was read on, and held in memory, after the client had left.
- 956083e: Under a response function, the Express app's response keeps what Node would have sent:
  
  - the status, status message and headers passed to `res.writeHead()`, which were dropped;
  - a string written with an encoding (`res.write(data, "hex")`), which was encoded as UTF-8;
  - the callbacks of `res.write()` and `res.end()`, which were never called, and `res.end()` returns the response;
  - backpressure: `res.write()` returns false, and `drain` follows, when the app writes faster than the response is sent. The app's whole output was held in memory.
  
  A Response without a body, returned by the response function, is sent without a body: the app's body was sent with it.
- c7e1579: The request URL takes its host, like its protocol, from Express's `trust proxy` setting: the first `X-Forwarded-Host` when the setting trusts the peer, with Express 4 and 5. Behind a proxy that terminates TLS, the URL was `https://<internal host>/…`. A relative redirect `Location` read by `responseAdapter` is made absolute with the origin of the request URL, so it follows `trust proxy` and the `origin` option too.
  
  `createRequestAdapter`'s adapter takes an optional third argument, the protocol and host the server framework resolved for the request (`RequestOrigin`).
- 956083e: A request whose `Host` header, or trusted forwarded host, isn't a host and an optional port is rejected with a `BadRequestError` (400), as is `OPTIONS *`. The header was pasted in front of the path: with `Host: x/admin?`, a request for `/public` got the URL `http://x/admin?/public`, so a universal handler saw the path `/admin` while Express or Fastify routed `/public`. A request whose target is a full URL (`GET http://example.com/path`) takes its host and path from it, instead of failing with a 500. Without `next`, the Express adapter answers a `BadRequestError` with a 400 and doesn't log it.
- Updated dependencies [d8e6816]
- Updated dependencies [956083e]
- Updated dependencies [c7e1579]
- Updated dependencies [956083e]
- Updated dependencies [956083e]
- Updated dependencies [956083e]
- Updated dependencies [d8e6816]
  - @universal-middleware/core@0.6.2
  - @universal-middleware/node@0.2.8

## 0.5.2

### Patch Changes

- aa3d958: When a response function replaces the Response, the body of the replaced one is cancelled, so an endless body (Server-Sent Events, a proxied stream) no longer keeps running. It is left alone when the replacement still reads it (the same stream, `pipeThrough`, `clone()`, `text()`, a wrapper that pulls from it). With Express, a response function no longer makes the adapter keep a second copy of the app's output in memory.
- 967b047: The packages declare `engines.node: ">=22"`, the versions they are built for and tested on. Node 20 reached its end of life in April 2026; package managers now warn when installing on it.
- bbe2ee8: `getRuntime` is exported, as the other adapters already did. The Express adapter also exports the `NodeAdapterHandlerOptions` and `NodeAdapterMiddlewareOptions` types of its `createHandler` and `createMiddleware` options.
- e0215e0: fix(express): `apply()` and `App` type-check against Express 4 and 5 apps without needing `express4` types, which the published declarations used to import
- 92a3206: `createIncomingMessage`, which `connectToWeb` uses when it creates the Node request itself, gives the request a `Host` header from the request URL unless the `Request` has one. Without it, `req.headers.host` was undefined, and universal handlers saw `http://localhost/…` with a warning, whatever host the request was for.
- Updated dependencies [aa3d958]
- Updated dependencies [7d163e4]
- Updated dependencies [967b047]
- Updated dependencies [a8c7d38]
- Updated dependencies [3953127]
- Updated dependencies [6f3d3dc]
- Updated dependencies [2d36e0d]
- Updated dependencies [92a3206]
- Updated dependencies [01f8ccb]
- Updated dependencies [eca2954]
  - @universal-middleware/core@0.6.1
  - @universal-middleware/node@0.2.7

## 0.5.1

### Patch Changes

- Updated dependencies [0dc053f]
  - @universal-middleware/core@0.6.0
  - @universal-middleware/node@0.2.6

## 0.5.0

### Minor Changes

- 627168a: feat!: routes registered with `apply()` follow rou3 v0.12 through `@universal-middleware/core` 0.5, which aligns them with URLPattern: `*` matches the rest of the path, a bare `**` sets `runtime.params["0"]`, a `-` ends a param name, only one trailing slash is ignored, and a route holds at most one catch-all. See the core 0.5.0 changelog.

## 0.4.32

### Patch Changes

- 6ca1d6d: On Express, a request body of up to 1 MiB that a universal middleware read is no longer empty for the Express handlers that run after it, such as `express.json()`.
- daf1869: fix(express): `connectToWeb()` gives the app's routes the caller's context through `getContext(req)`, including the context srvx keeps on the request
- 6add5b5: fix(express): use the body already parsed by `express.json()` and the like instead of failing on the consumed stream
- Updated dependencies [10e6e5f]
- Updated dependencies [6add5b5]
- Updated dependencies [6bb65ff]
- Updated dependencies [6add5b5]
  - @universal-middleware/core@0.5.0
  - @universal-middleware/node@0.2.5

## 0.4.31

### Patch Changes

- d75c417: fix(express): strip hop-by-hop headers in `connectToWeb`
- 5421dcd: fix(express): make the synthetic request socket a real EventEmitter

  `connectToWeb`'s synthetic `IncomingMessage` used a bare-object socket stub. On a
  body parser's drain path (e.g. an oversized body → 413), `on-finished` attaches
  an `error`/`close` listener to the socket, which threw `ee.on is not a function`
  and crashed the request instead of returning the error status. The stub is now an
  `EventEmitter`.

- 81eacd5: fix(express): report HTTP version, raw headers and completion on the synthetic request
- Updated dependencies [5bf08ce]
- Updated dependencies [b26ca94]
- Updated dependencies [3e5f59e]
- Updated dependencies [20f6325]
- Updated dependencies [5421dcd]
  - @universal-middleware/node@0.2.2

## 0.4.30

### Patch Changes

- 2e96c24: fix: createIncomingMessage fails without content-length

## 0.4.29

### Patch Changes

- 2cce302: fix: propagate cancel event

## 0.4.28

### Patch Changes

- 060a74e: fix: duplicated Set-Cookie headers when Express response transformers mirror cookies already set on the response.
- Updated dependencies [060a74e]
  - @universal-middleware/core@0.4.18
  - @universal-middleware/node@0.2.1

## 0.4.27

### Patch Changes

- cd60e02: fix(node): wire request.signal to client disconnect, backpressure
- Updated dependencies [cd60e02]
  - @universal-middleware/node@0.2.0

## 0.4.26

### Patch Changes

- 2f31e30: feat: move node utilities in a dedicated package
- Updated dependencies [2f31e30]
  - @universal-middleware/node@0.1.0

## 0.4.25

### Patch Changes

- 85c54f0: feat: dedicated /request export for better tree-shaking
- 85c54f0: fix: avoid circular imports

## 0.4.24

### Patch Changes

- 636b4bc: fix: apply typings to allow more lenient middleware types
- Updated dependencies [636b4bc]
  - @universal-middleware/core@0.4.17

## 0.4.23

### Patch Changes

- f34e0ff: feat: upgrade dependencies
- Updated dependencies [f34e0ff]
  - @universal-middleware/core@0.4.15

## 0.4.22

### Patch Changes

- 60b8c22: fix: `connectToWeb` does not clash with srvx Request

## 0.4.21

### Patch Changes

- c530bb4: fix: respect X-Forwarded-Proto

## 0.4.20

### Patch Changes

- 82213e1: fix(express): better `req` and `res` typing
- Updated dependencies [82213e1]
  - @universal-middleware/core@0.4.13

## 0.4.19

### Patch Changes

- 253b2f4: fix: dynamically import node:stream

## 0.4.18

### Patch Changes

- f0ea4c3: feat: declare static context through enhance
- Updated dependencies [f0ea4c3]
  - @universal-middleware/core@0.4.9

## 0.4.17

### Patch Changes

- Updated dependencies [bd67eba]
  - @universal-middleware/core@0.4.8

## 0.4.16

### Patch Changes

- 7ddfafc: feat: export App type

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.3.3

## [0.4.15](https://github.com/magne4000/universal-middleware/compare/express-v0.4.14...express-v0.4.15) (2025-04-17)

### Bug Fixes

- **deps:** update all non-major dependencies ([#148](https://github.com/magne4000/universal-middleware/issues/148)) ([c563509](https://github.com/magne4000/universal-middleware/commit/c563509d74b2c52ca3638f10b632684bc694a67a))

## [0.4.14](https://github.com/magne4000/universal-middleware/compare/express-v0.4.13...express-v0.4.14) (2025-04-06)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.7

## [0.4.13](https://github.com/magne4000/universal-middleware/compare/express-v0.4.12...express-v0.4.13) (2025-04-06)

### Features

- add support for express@5 ([#145](https://github.com/magne4000/universal-middleware/issues/145)) ([2d8703e](https://github.com/magne4000/universal-middleware/commit/2d8703e1ccc5e558c0dfb8a5bc70c4da00dd2c29))

## [0.4.12](https://github.com/magne4000/universal-middleware/compare/express-v0.4.11...express-v0.4.12) (2025-04-02)

### Bug Fixes

- **express:** fix redirect URL computation ([196605a](https://github.com/magne4000/universal-middleware/commit/196605a571a20b723859eb6743144926973ad85c))

## [0.4.11](https://github.com/magne4000/universal-middleware/compare/express-v0.4.10...express-v0.4.11) (2025-04-01)

### Bug Fixes

- **express:** redirect to correct URL ([a01268a](https://github.com/magne4000/universal-middleware/commit/a01268a6e1c7820a43fedeb62f3331007ec2458b))

## [0.4.10](https://github.com/magne4000/universal-middleware/compare/express-v0.4.9...express-v0.4.10) (2025-04-01)

### Bug Fixes

- ensure late errors are forwarded as expected ([#138](https://github.com/magne4000/universal-middleware/issues/138)) ([f37cac7](https://github.com/magne4000/universal-middleware/commit/f37cac764b8b2fe054b297a52bbf12cde7076949))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.6

## [0.4.9](https://github.com/magne4000/universal-middleware/compare/express-v0.4.8...express-v0.4.9) (2025-03-26)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.5

## [0.4.8](https://github.com/magne4000/universal-middleware/compare/express-v0.4.7...express-v0.4.8) (2025-03-06)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.4

## [0.4.7](https://github.com/magne4000/universal-middleware/compare/express-v0.4.6...express-v0.4.7) (2025-03-05)

### Features

- new utils ([#125](https://github.com/magne4000/universal-middleware/issues/125)) ([e4fb3e8](https://github.com/magne4000/universal-middleware/commit/e4fb3e86ec97224a24336b49febb75499c29b2d9))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.3

## [0.4.6](https://github.com/magne4000/universal-middleware/compare/express-v0.4.5...express-v0.4.6) (2025-03-05)

### Bug Fixes

- **express:** large streams are no longer terminated unexpectedly ([#123](https://github.com/magne4000/universal-middleware/issues/123)) ([82c43f1](https://github.com/magne4000/universal-middleware/commit/82c43f12f254d0b26505a19f7d58c3480ab7883a))

## [0.4.5](https://github.com/magne4000/universal-middleware/compare/express-v0.4.4...express-v0.4.5) (2025-03-04)

### Bug Fixes

- **express:** better back-pressure handling ([509a6aa](https://github.com/magne4000/universal-middleware/commit/509a6aad3ab63d256b888a2cf02add566f56116c))

## [0.4.4](https://github.com/magne4000/universal-middleware/compare/express-v0.4.3...express-v0.4.4) (2025-03-03)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.2

## [0.4.3](https://github.com/magne4000/universal-middleware/compare/express-v0.4.2...express-v0.4.3) (2025-02-27)

### Bug Fixes

- **express:** fallback to 404 if next does not exist ([0a771ee](https://github.com/magne4000/universal-middleware/commit/0a771eee52967c86f9315a5fa09bc788fe1df054))

## [0.4.2](https://github.com/magne4000/universal-middleware/compare/express-v0.4.1...express-v0.4.2) (2025-02-26)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.1

## [0.4.1](https://github.com/magne4000/universal-middleware/compare/express-v0.4.0...express-v0.4.1) (2025-02-13)

### Bug Fixes

- Handle redirect when converting node response to standard ([#107](https://github.com/magne4000/universal-middleware/issues/107)) ([7f1afdb](https://github.com/magne4000/universal-middleware/commit/7f1afdb1c5adadfd55a4eac26c8c0da46e8e2305))

## [0.4.0](https://github.com/magne4000/universal-middleware/compare/express-v0.3.3...express-v0.4.0) (2025-01-21)

### ⚠ BREAKING CHANGES

- drop support for Deno v1

### Features

- Default to 404 when a `UniversalHandler` does not return a Response ([cc44c7c](https://github.com/magne4000/universal-middleware/commit/cc44c7cc1ef6f29df278ddabc093b4225b7e7bd5))
- Universal Router support for most adapters ([cc44c7c](https://github.com/magne4000/universal-middleware/commit/cc44c7cc1ef6f29df278ddabc093b4225b7e7bd5))
- update Deno support ([cc44c7c](https://github.com/magne4000/universal-middleware/commit/cc44c7cc1ef6f29df278ddabc093b4225b7e7bd5))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.0

## [0.3.2](https://github.com/magne4000/universal-middleware/compare/express-v0.3.1...express-v0.3.2) (2024-12-09)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.3.2

## [0.3.1](https://github.com/magne4000/universal-middleware/compare/express-v0.3.0...express-v0.3.1) (2024-12-04)

### Features

- document runtime and add adapter specific properties ([203febf](https://github.com/magne4000/universal-middleware/commit/203febfec402d095a443b21255a8c2d4fa99fcab))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.3.1

## [0.3.0](https://github.com/magne4000/universal-middleware/compare/express-v0.2.10...express-v0.3.0) (2024-11-28)

### ⚠ BREAKING CHANGES

- add Context typings to NodeHandler and NodeMiddleware

### Features

- add the ability to `pipe` adapter middlewares in addition to universal ones ([#66](https://github.com/magne4000/universal-middleware/issues/66)) ([28332e3](https://github.com/magne4000/universal-middleware/commit/28332e3e2bc3c2730191655ae77f56ab6a33d771))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.3.0

## [0.2.10](https://github.com/magne4000/universal-middleware/compare/express-v0.2.9...express-v0.2.10) (2024-11-27)

### Features

- export are now self-contained bundles by default ([adf9f30](https://github.com/magne4000/universal-middleware/commit/adf9f3007ac7655e6288fef24d418b159c79d8fd))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.2.14

## 0.2.9 (2024-10-15)

### Features

- @universal-middleware/compress package ([#41](https://github.com/magne4000/universal-middleware/issues/41)) ([97fd518](https://github.com/magne4000/universal-middleware/commit/97fd51819192a1d8b1d6659995b197ae8ddeb163))

## [0.2.7](https://github.com/magne4000/universal-handler/compare/@universal-middleware/express@0.2.6...@universal-middleware/express@0.2.7) (2024-10-08)

### Features

- add env() helper ([#32](https://github.com/magne4000/universal-handler/issues/32)) ([9fc051f](https://github.com/magne4000/universal-handler/commit/9fc051f6423aac20a5a3c676893c88f9813a3069))

## [0.2.6](https://github.com/magne4000/universal-handler/compare/@universal-middleware/express@0.2.5...@universal-middleware/express@0.2.6) (2024-09-11)

### Features

- access route parameters ([#29](https://github.com/magne4000/universal-handler/issues/29)) ([3a7d500](https://github.com/magne4000/universal-handler/commit/3a7d500abe579f1d2387de038a7a437091be9e0d))

## [0.2.5](https://github.com/magne4000/universal-handler/compare/@universal-middleware/express@0.2.4...@universal-middleware/express@0.2.5) (2024-09-09)

## [0.2.4](https://github.com/magne4000/universal-handler/compare/@universal-middleware/express@0.2.3...@universal-middleware/express@0.2.4) (2024-09-09)

### Features

- getContext returns Context without undefined ([f3f0977](https://github.com/magne4000/universal-handler/commit/f3f0977781da43131ad6b60bc63a25d913d8758c))

## [0.2.3](https://github.com/magne4000/universal-handler/compare/@universal-middleware/express@0.2.2...@universal-middleware/express@0.2.3) (2024-09-02)

### Bug Fixes

- request path fix with express request adapter ([d0f8cac](https://github.com/magne4000/universal-handler/commit/d0f8cacce296f9c856fdb3c3525ee52d3abded1f))

### Features

- adapter-cloudflare ([#23](https://github.com/magne4000/universal-handler/issues/23)) ([e6129e3](https://github.com/magne4000/universal-handler/commit/e6129e35bce87af34d45ed361140fb69ed822ffa))

## [0.2.2](https://github.com/magne4000/universal-handler/compare/@universal-middleware/express@0.2.1...@universal-middleware/express@0.2.2) (2024-08-21)

## [0.2.1](https://github.com/magne4000/universal-handler/compare/@universal-middleware/express@0.2.0...@universal-middleware/express@0.2.1) (2024-08-19)

### Features

- Add support for Fastify ([#17](https://github.com/magne4000/universal-handler/issues/17)) ([fcd2fdd](https://github.com/magne4000/universal-handler/commit/fcd2fdd14f04022621f997d6655442dc77a4d9b0))
- h3 ([#18](https://github.com/magne4000/universal-handler/issues/18)) ([74a774d](https://github.com/magne4000/universal-handler/commit/74a774deaf56e60ee6be13d2e78f132bdcbe7b9c))

# [0.2.0](https://github.com/magne4000/universal-handler/compare/@universal-middleware/express@0.1.1...@universal-middleware/express@0.2.0) (2024-08-18)

- `universal-middleware` ([8ed60e7](https://github.com/magne4000/universal-handler/commit/8ed60e7f5441e657c60faa6a0a630667b9a8258e))

### BREAKING CHANGES

- All utils now accepts Handler and Middleware factories instead of direct Handler or Middleware

- feat: support for In and Out Context

- feat: webroute adapter

- chore: deno.lock

- fixes

- fix: typings

- feat: initial support for runtime parameter

- chore: update package.sjon

- chore: update package.sjon

- chore: dedupe webroute

- chore: return context update

- feat: complete webroute support

- chore: better TS types for webroute generated exports

- refactor: dts generation

- tests: auto generated exports typings

- chore: deps

- release: @universal-middleware/webroute@0.1.0

- chore: prepare files for release

- chore: update deno lock files

- chore: deno lock false

- chore: deno --unstable-byonm

- doc(universal-middleware): readme

- doc: symlink global README to universal-middleware package

- doc: intro to universal-middleware usage

- doc: README

## 0.1.1 (2024-07-19)

### Bug Fixes

- **express:** do not crash on null body. fixes [#13](https://github.com/magne4000/universal-handler/issues/13) ([0766257](https://github.com/magne4000/universal-handler/commit/07662575918a0fea26b9f1aa203ee60a8037852d))

### Features

- handler and middleware adapter for connect-like ([ee82abb](https://github.com/magne4000/universal-handler/commit/ee82abbdbd0dd9e077755e9db2f2cf06559c1f93))
- hono adapter ([#10](https://github.com/magne4000/universal-handler/issues/10)) ([044bc66](https://github.com/magne4000/universal-handler/commit/044bc6608851c3f3d3a68dc413e3c769fa22647c))
- working adapter-express ([0c18a2a](https://github.com/magne4000/universal-handler/commit/0c18a2afb7c104a0d5e2b9c6dbff735b30b0bf6b))

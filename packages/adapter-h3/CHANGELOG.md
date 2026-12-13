## [0.3.3](https://github.com/magne4000/universal-middleware/compare/h3-v0.3.2...h3-v0.3.3) (2024-12-09)

## 0.7.3

### Patch Changes

- b694858: Peer dependency ranges are now optimistic (`>=` instead of `^`), so a new major version of a framework, such as Hono 5, no longer triggers an unmet peer dependency.
- Updated dependencies [b694858]
  - @universal-middleware/core@0.7.3

## 0.7.2

### Patch Changes

- d305bf9: A middleware registered on its own (`app.use()`, srvx's `middleware`, webroute's `use()`) that reads the request body no longer leaves none for the middlewares and the route after it.
  Express, Fastify and Elysia already kept it.

## 0.7.1

### Patch Changes

- f663733: A response function can change the headers of a Response that has immutable headers. A route that returned `Response.redirect()` or a `fetch()` response answered 500 `TypeError: immutable` as soon as a response function set or deleted a header, and so did a response function that changed the headers after an earlier one returned such a Response. A response function now gets a copy with the same status, headers and body, with `apply()`, with `pipe()` and with middlewares registered one by one. Express and Fastify already copied a route's Response: there, only the second case failed.
  
  `withMutableHeaders(response)` is exported for adapters: it returns that copy when the headers are immutable, else the Response itself, as it does for `Response.error()`.
- Updated dependencies [f663733]
- Updated dependencies [b4dfd06]
  - @universal-middleware/core@0.7.2

## 0.7.0

### Minor Changes

- 4eb9f91: **BREAKING CHANGE:** supports h3 v2 only (`h3@^2`). Stay on `@universal-middleware/h3@^0.6` for h3 v1.
  
  Migrating:
  
  - Remove `onBeforeResponse: universalOnBeforeResponse` from the app options: `universalOnBeforeResponse` is gone. Middlewares are h3 v2 middlewares (`(event, next)`), and response functions run around `next()`.
  - `createApp()` and `createRouter()` become `new H3()`. `App` is now an alias of h3's `H3`.
  - The universal middlewares and handlers get h3's own `event.req`. `getRuntime(event)` reads `env`, `ctx` and the Node `req`/`res` from `event.runtime`, and `ctx.waitUntil` is set when the runtime provides one.
  - Response functions also run on a 404 response, which they skipped with h3 v1.

### Patch Changes

- Updated dependencies [4eb9f91]
  - @universal-middleware/core@0.7.1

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

- fb1a3f7: A response function that returns a new Response works behind `toWebHandler` (Bun, Deno, any `fetch` runtime): `compress()`, or any function that reads the body, no longer throws `Response body object should not be disturbed or locked`, and a Response that replaces the body without reading it is sent instead of the original. Behind `toNodeListener`, a request that any response function runs on no longer reaches `onError` with `ERR_HTTP_HEADERS_SENT`, and `onAfterResponse` runs for it.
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

## 0.5.2

### Patch Changes

- aa3d958: When a response function replaces the Response, the body of the replaced one is cancelled, so an endless body (Server-Sent Events, a proxied stream) no longer keeps running. It is left alone when the replacement still reads it (the same stream, `pipeThrough`, `clone()`, `text()`, a wrapper that pulls from it). With Express, a response function no longer makes the adapter keep a second copy of the app's output in memory.
- 967b047: The packages declare `engines.node: ">=22"`, the versions they are built for and tested on. Node 20 reached its end of life in April 2026; package managers now warn when installing on it.
- bbe2ee8: `getRuntime` is exported, as the other adapters already did. The Express adapter also exports the `NodeAdapterHandlerOptions` and `NodeAdapterMiddlewareOptions` types of its `createHandler` and `createMiddleware` options.
- 936456e: `@universal-middleware/h3` and `@universal-middleware/elysia` now declare `h3` and `elysia` as peer dependencies, so they resolve the framework they import under strict package managers (pnpm without hoisting, Yarn PnP).
- 6f3d3dc: A `HEAD` request answered with a streaming body that never ends (for example Server-Sent Events) no longer hangs: the response is sent with its status and headers and the body is cancelled.
- 94a8ea6: A response function no longer turns a route that returns a value h3 itself converts into a 500 (`Payload is not a Response or BodyInit compatible`). Objects, arrays, numbers and booleans are sent as JSON, strings as HTML, `null` as 204, and Node streams and objects with `arrayBuffer()` as h3 sends them, with the status and headers set on the event.
- eca2954: Framework peer dependencies accept the whole major version (`hono ^4`, `fastify ^5`, `h3 ^1`, `elysia ^1`, `@webroute/route ^0.8`, `@cloudflare/workers-types ^4 || ^5`) instead of the latest release when the package was built (`hono ^4.13.13`, `@cloudflare/workers-types ^5.20261004.1`, …), which gave apps on an older minor an unmet peer warning.
- Updated dependencies [aa3d958]
- Updated dependencies [7d163e4]
- Updated dependencies [967b047]
- Updated dependencies [a8c7d38]
- Updated dependencies [3953127]
- Updated dependencies [6f3d3dc]
- Updated dependencies [eca2954]
  - @universal-middleware/core@0.6.1

## 0.5.1

### Patch Changes

- Updated dependencies [0dc053f]
  - @universal-middleware/core@0.6.0

## 0.5.0

### Minor Changes

- 627168a: feat!: routes registered with `apply()` follow rou3 v0.12 through `@universal-middleware/core` 0.5, which aligns them with URLPattern: `*` matches the rest of the path, a bare `**` sets `runtime.params["0"]`, a `-` ends a param name, only one trailing slash is ignored, and a route holds at most one catch-all. See the core 0.5.0 changelog.

## 0.4.18

### Patch Changes

- Updated dependencies [10e6e5f]
- Updated dependencies [6bb65ff]
  - @universal-middleware/core@0.5.0

## 0.4.17

### Patch Changes

- 636b4bc: fix: apply typings to allow more lenient middleware types
- Updated dependencies [636b4bc]
  - @universal-middleware/core@0.4.17

## 0.4.16

### Patch Changes

- f34e0ff: feat: upgrade dependencies
- Updated dependencies [f34e0ff]
  - @universal-middleware/core@0.4.15

## 0.4.15

### Patch Changes

- c035641: fix: extract req/res from srvx
- Updated dependencies [c035641]
  - @universal-middleware/core@0.4.14

## 0.4.14

### Patch Changes

- 2a49083: fix: forward cloudflare context

## 0.4.13

### Patch Changes

- 519ea43: fix: Response callback could receive an empty Response

## 0.4.12

### Patch Changes

- f0ea4c3: feat: declare static context through enhance
- Updated dependencies [f0ea4c3]
  - @universal-middleware/core@0.4.9

## 0.4.11

### Patch Changes

- Updated dependencies [bd67eba]
  - @universal-middleware/core@0.4.8

## 0.4.10

### Patch Changes

- 7ddfafc: feat: export App type

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.3.3

## [0.4.9](https://github.com/magne4000/universal-middleware/compare/h3-v0.4.8...h3-v0.4.9) (2025-04-06)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.7

## [0.4.8](https://github.com/magne4000/universal-middleware/compare/h3-v0.4.7...h3-v0.4.8) (2025-04-01)

### Bug Fixes

- ensure late errors are forwarded as expected ([#138](https://github.com/magne4000/universal-middleware/issues/138)) ([f37cac7](https://github.com/magne4000/universal-middleware/commit/f37cac764b8b2fe054b297a52bbf12cde7076949))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.6

## [0.4.7](https://github.com/magne4000/universal-middleware/compare/h3-v0.4.6...h3-v0.4.7) (2025-03-26)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.5

## [0.4.6](https://github.com/magne4000/universal-middleware/compare/h3-v0.4.5...h3-v0.4.6) (2025-03-06)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.4

## [0.4.5](https://github.com/magne4000/universal-middleware/compare/h3-v0.4.4...h3-v0.4.5) (2025-03-05)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.3

## [0.4.4](https://github.com/magne4000/universal-middleware/compare/h3-v0.4.3...h3-v0.4.4) (2025-03-05)

### Bug Fixes

- **express:** large streams are no longer terminated unexpectedly ([#123](https://github.com/magne4000/universal-middleware/issues/123)) ([82c43f1](https://github.com/magne4000/universal-middleware/commit/82c43f12f254d0b26505a19f7d58c3480ab7883a))

## [0.4.3](https://github.com/magne4000/universal-middleware/compare/h3-v0.4.2...h3-v0.4.3) (2025-03-04)

### Bug Fixes

- **h3:** memoize request ([7bc79af](https://github.com/magne4000/universal-middleware/commit/7bc79af17c716152d54b72b83c795fb5ccf92ddd))

## [0.4.2](https://github.com/magne4000/universal-middleware/compare/h3-v0.4.1...h3-v0.4.2) (2025-03-03)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.2

## [0.4.1](https://github.com/magne4000/universal-middleware/compare/h3-v0.4.0...h3-v0.4.1) (2025-02-26)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.1

## [0.4.0](https://github.com/magne4000/universal-middleware/compare/h3-v0.3.3...h3-v0.4.0) (2025-01-21)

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

## [0.3.2](https://github.com/magne4000/universal-middleware/compare/h3-v0.3.1...h3-v0.3.2) (2024-12-09)

### Bug Fixes

- ensure h3 eventHandler is called ([#82](https://github.com/magne4000/universal-middleware/issues/82)) ([8dd3cc3](https://github.com/magne4000/universal-middleware/commit/8dd3cc385f06a46afec9239897b10361bd09b4ed))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.3.2

## [0.3.0](https://github.com/magne4000/universal-middleware/compare/h3-v0.2.9...h3-v0.3.0) (2024-11-28)

### ⚠ BREAKING CHANGES

- add Context typings to H3Handler and H3Middleware

### Features

- add the ability to `pipe` adapter middlewares in addition to universal ones ([#66](https://github.com/magne4000/universal-middleware/issues/66)) ([28332e3](https://github.com/magne4000/universal-middleware/commit/28332e3e2bc3c2730191655ae77f56ab6a33d771))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.3.0

## [0.3.1](https://github.com/magne4000/universal-middleware/compare/h3-v0.3.0...h3-v0.3.1) (2024-12-04)

### Features

- document runtime and add adapter specific properties ([203febf](https://github.com/magne4000/universal-middleware/commit/203febfec402d095a443b21255a8c2d4fa99fcab))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.3.1

## [0.2.9](https://github.com/magne4000/universal-middleware/compare/h3-v0.2.8...h3-v0.2.9) (2024-11-27)

### Features

- export are now self-contained bundles by default ([adf9f30](https://github.com/magne4000/universal-middleware/commit/adf9f3007ac7655e6288fef24d418b159c79d8fd))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.2.14

## 0.2.8 (2024-10-15)

### Features

- @universal-middleware/compress package ([#41](https://github.com/magne4000/universal-middleware/issues/41)) ([97fd518](https://github.com/magne4000/universal-middleware/commit/97fd51819192a1d8b1d6659995b197ae8ddeb163))

## [0.2.7](https://github.com/magne4000/universal-handler/compare/@universal-middleware/h3@0.2.6...@universal-middleware/h3@0.2.7) (2024-10-10)

### Features

- add req and res to h3 runtime ([495424b](https://github.com/magne4000/universal-handler/commit/495424b349209ef9b77fe4c5ace117633f3fc740))

## [0.2.6](https://github.com/magne4000/universal-handler/compare/@universal-middleware/h3@0.2.5...@universal-middleware/h3@0.2.6) (2024-10-09)

## [0.2.5](https://github.com/magne4000/universal-handler/compare/@universal-middleware/h3@0.2.4...@universal-middleware/h3@0.2.5) (2024-10-08)

### Features

- add env() helper ([#32](https://github.com/magne4000/universal-handler/issues/32)) ([9fc051f](https://github.com/magne4000/universal-handler/commit/9fc051f6423aac20a5a3c676893c88f9813a3069))

## [0.2.4](https://github.com/magne4000/universal-handler/compare/@universal-middleware/h3@0.2.3...@universal-middleware/h3@0.2.4) (2024-09-11)

### Features

- access route parameters ([#29](https://github.com/magne4000/universal-handler/issues/29)) ([3a7d500](https://github.com/magne4000/universal-handler/commit/3a7d500abe579f1d2387de038a7a437091be9e0d))

## [0.2.3](https://github.com/magne4000/universal-handler/compare/@universal-middleware/h3@0.2.2...@universal-middleware/h3@0.2.3) (2024-09-09)

## [0.2.2](https://github.com/magne4000/universal-handler/compare/@universal-middleware/h3@0.2.1...@universal-middleware/h3@0.2.2) (2024-09-09)

### Features

- adapter-cloudflare ([#23](https://github.com/magne4000/universal-handler/issues/23)) ([e6129e3](https://github.com/magne4000/universal-handler/commit/e6129e35bce87af34d45ed361140fb69ed822ffa))
- getContext returns Context without undefined ([f3f0977](https://github.com/magne4000/universal-handler/commit/f3f0977781da43131ad6b60bc63a25d913d8758c))

## [0.2.1](https://github.com/magne4000/universal-handler/compare/@universal-middleware/h3@0.2.0...@universal-middleware/h3@0.2.1) (2024-08-21)

# 0.2.0 (2024-08-19)

### Features

- h3 ([#18](https://github.com/magne4000/universal-handler/issues/18)) ([74a774d](https://github.com/magne4000/universal-handler/commit/74a774deaf56e60ee6be13d2e78f132bdcbe7b9c))

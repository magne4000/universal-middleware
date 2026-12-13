# Changelog

## 0.4.1

### Patch Changes

- b694858: Peer dependency ranges are now optimistic (`>=` instead of `^`), so a new major version of a framework, such as Hono 5, no longer triggers an unmet peer dependency.

## 0.4.0

### Minor Changes

- 4eb9f91: **BREAKING CHANGE:** the `h3` exports target h3 v2 (`h3@^2`), as `@universal-middleware/h3` now does. `createNodeHandler` and `createEdgeHandler` from `@universal-middleware/vercel/h3` take an h3 v2 app.

## 0.3.0

### Minor Changes

- 1b37e70: `compress()` declares `order: MiddlewareOrder.RESPONSE_COMPRESSION`. With `apply()` or `pipe()`, it runs once a `Response` exists, wherever it is listed: `apply(app, [sirv("public"), compress()])` now compresses the files `sirv()` serves, and a middleware with a lower `order` that rewrites the body gets it uncompressed, even when listed after `compress()`. Registered one by one with the server, it still runs where it is registered.

### Patch Changes

- f31adbc: compress and sirv bundle the Universal Middleware packages they build on again, so they load under a strict resolver such as Yarn PnP, which refused those imports. The published compress 0.2.38 imported `@universal-middleware/core` and `@universal-middleware/elysia`, and sirv 0.1.30 imported `@universal-middleware/express`, without declaring them, because the release packed them while those packages were being rebuilt.

## 0.2.38

### Patch Changes

- ab96dd1: Importing an adapter entry such as `@universal-middleware/compress/hono` works again: its JS and types no longer import `universal-middleware`, which was only a devDependency.
- 7d598dc: The `threshold` option of the compress middleware is now applied; responses were always compared against the default of 1024 bytes.
- d1363db: The packages that the published files import, at runtime or only in their types, are declared as peer dependencies: each adapter's framework (optional for type-only packages such as `@cloudflare/workers-types`), and for compress and sirv the frameworks of their per-server entries, all optional. The Vercel adapter no longer installs `@universal-middleware/express`, which it only needs for types; it and the other adapter packages it references are optional peers.
- 967b047: The packages declare `engines.node: ">=22"`, the versions they are built for and tested on. Node 20 reached its end of life in April 2026; package managers now warn when installing on it.
- eca2954: Framework peer dependencies accept the whole major version (`hono ^4`, `fastify ^5`, `h3 ^1`, `elysia ^1`, `@webroute/route ^0.8`, `@cloudflare/workers-types ^4 || ^5`) instead of the latest release when the package was built (`hono ^4.13.13`, `@cloudflare/workers-types ^5.20261004.1`, …), which gave apps on an older minor an unmet peer warning.

## 0.2.37

### Patch Changes

- aeecf27: fix(compress): cancel the source stream when the compressed output is cancelled
- 00ba830: fix(compress): honor `*` in `Accept-Encoding`
- 2cd7b87: fix(compress): honor `q=0` in `Accept-Encoding` as a refusal

## 0.2.36

### Patch Changes

- cd60e02: fix(node): wire request.signal to client disconnect, backpressure

## 0.2.35

### Patch Changes

- f34e0ff: feat: upgrade dependencies

## 0.2.34

### Patch Changes

- ec2d5c3: fix(deps): update all non-major dependencies

## 0.2.33

### Patch Changes

- 82213e1: fix(express): better `req` and `res` typing

## 0.2.32

### Patch Changes

- 4dd534b: fix(deps): update all non-major dependencies

## 0.2.31

### Patch Changes

- 540b8d8: feat: add srvx support

## [0.2.30](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.29...compress-v0.2.30) (2025-04-21)

### Features

- add cancellation handling to compression transform ([#154](https://github.com/magne4000/universal-middleware/issues/154)) ([d61afe8](https://github.com/magne4000/universal-middleware/commit/d61afe80fc320ba7ea8b9cb50c2452d4aecb3b9b))

## [0.2.29](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.28...compress-v0.2.29) (2025-04-17)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.20

## [0.2.28](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.27...compress-v0.2.28) (2025-04-06)

### Features

- **compress:** compress stream are now flushable ([#144](https://github.com/magne4000/universal-middleware/issues/144)) ([8235847](https://github.com/magne4000/universal-middleware/commit/823584751041516889c7cc7ee077fffc74fa5b04))

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.4.7
    - universal-middleware bumped to 0.6.19

## [0.2.27](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.26...compress-v0.2.27) (2025-04-06)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.18

## [0.2.26](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.25...compress-v0.2.26) (2025-04-03)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.17

## [0.2.25](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.24...compress-v0.2.25) (2025-04-02)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.16

## [0.2.24](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.23...compress-v0.2.24) (2025-04-01)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.15

## [0.2.23](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.22...compress-v0.2.23) (2025-04-01)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.4.6
    - universal-middleware bumped to 0.6.14

## [0.2.22](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.21...compress-v0.2.22) (2025-03-26)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.4.5
    - universal-middleware bumped to 0.6.13

## [0.2.21](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.20...compress-v0.2.21) (2025-03-06)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.4.4
    - universal-middleware bumped to 0.6.12

## [0.2.20](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.19...compress-v0.2.20) (2025-03-05)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.4.3
    - universal-middleware bumped to 0.6.11

## [0.2.19](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.18...compress-v0.2.19) (2025-03-05)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.10

## [0.2.18](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.17...compress-v0.2.18) (2025-03-04)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.9

## [0.2.17](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.16...compress-v0.2.17) (2025-03-04)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.8

## [0.2.16](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.15...compress-v0.2.16) (2025-03-04)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.7

## [0.2.15](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.14...compress-v0.2.15) (2025-03-04)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.6

## [0.2.14](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.13...compress-v0.2.14) (2025-03-04)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.5

## [0.2.13](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.12...compress-v0.2.13) (2025-03-03)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.4.2
    - universal-middleware bumped to 0.6.4

## [0.2.12](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.11...compress-v0.2.12) (2025-02-27)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.3

## [0.2.11](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.10...compress-v0.2.11) (2025-02-26)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.4.1
    - universal-middleware bumped to 0.6.2

## [0.2.10](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.9...compress-v0.2.10) (2025-02-13)

### Bug Fixes

- Handle redirect when converting node response to standard ([#107](https://github.com/magne4000/universal-middleware/issues/107)) ([7f1afdb](https://github.com/magne4000/universal-middleware/commit/7f1afdb1c5adadfd55a4eac26c8c0da46e8e2305))

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.1

## [0.2.9](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.8...compress-v0.2.9) (2025-01-21)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.4.0
    - universal-middleware bumped to 0.6.0

## [0.2.8](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.7...compress-v0.2.8) (2024-12-09)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.5.5

## [0.2.7](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.6...compress-v0.2.7) (2024-12-09)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.3.3
    - universal-middleware bumped to 0.5.4

## [0.2.6](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.5...compress-v0.2.6) (2024-12-09)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.3.2
    - universal-middleware bumped to 0.5.3

## [0.2.5](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.4...compress-v0.2.5) (2024-12-04)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.3.1
    - universal-middleware bumped to 0.5.2

## [0.2.4](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.3...compress-v0.2.4) (2024-11-28)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.5.1

## [0.2.3](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.2...compress-v0.2.3) (2024-11-28)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.3.0
    - universal-middleware bumped to 0.5.0

## [0.2.2](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.1...compress-v0.2.2) (2024-11-27)

### Features

- Add `vercel-edge` and `vercel-node` support ([f0b33f8](https://github.com/magne4000/universal-middleware/commit/f0b33f8fcb751d50f7062f4b450b7a2c30d9a460))
- export are now self-contained bundles by default ([adf9f30](https://github.com/magne4000/universal-middleware/commit/adf9f3007ac7655e6288fef24d418b159c79d8fd))

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.2.14
    - universal-middleware bumped to 0.4.0

## [0.2.1](https://github.com/magne4000/universal-middleware/compare/compress-v0.2.0...compress-v0.2.1) (2024-10-16)

### Features

- enable zlib compression when available ([d2f6509](https://github.com/magne4000/universal-middleware/commit/d2f6509164e09b0d3ee9d24ae4f7a5a9c558292b))

## 0.2.0 (2024-10-15)

### Features

- @universal-middleware/compress package ([#41](https://github.com/magne4000/universal-middleware/issues/41)) ([97fd518](https://github.com/magne4000/universal-middleware/commit/97fd51819192a1d8b1d6659995b197ae8ddeb163))

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.3.9
  - optionalDependencies
    - @universal-middleware/hono bumped from ^0 to ^0.2.12
    - @universal-middleware/express bumped from ^0 to ^0.2.9
    - @universal-middleware/webroute bumped from ^0 to ^0.2.8
    - @universal-middleware/fastify bumped from ^0 to ^0.3.6
    - @universal-middleware/h3 bumped from ^0 to ^0.2.8
    - @universal-middleware/elysia bumped from ^0 to ^0.2.2

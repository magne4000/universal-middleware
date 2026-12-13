# Changelog

## 0.5.1

### Patch Changes

- b694858: Peer dependency ranges are now optimistic (`>=` instead of `^`), so a new major version of a framework, such as Hono 5, no longer triggers an unmet peer dependency.
- Updated dependencies [88505d6]
- Updated dependencies [b694858]
  - @universal-middleware/express@0.6.3
  - @universal-middleware/elysia@0.9.2
  - @universal-middleware/fastify@0.7.2
  - @universal-middleware/h3@0.7.3
  - @universal-middleware/hattip@0.6.3
  - @universal-middleware/hono@0.6.3
  - @universal-middleware/core@0.7.3

## 0.5.0

### Minor Changes

- 4eb9f91: **BREAKING CHANGE:** the `h3` exports target h3 v2 (`h3@^2`), as `@universal-middleware/h3` now does. `createNodeHandler` and `createEdgeHandler` from `@universal-middleware/vercel/h3` take an h3 v2 app.

### Patch Changes

- Updated dependencies [4eb9f91]
- Updated dependencies [4eb9f91]
  - @universal-middleware/core@0.7.1
  - @universal-middleware/h3@0.7.0

## 0.4.38

### Patch Changes

- Updated dependencies [2f40695]
- Updated dependencies [2f40695]
- Updated dependencies [2f40695]
- Updated dependencies [2f40695]
- Updated dependencies [4685d38]
- Updated dependencies [fb1a3f7]
- Updated dependencies [47953b1]
- Updated dependencies [47953b1]
- Updated dependencies [2f40695]
- Updated dependencies [85573be]
- Updated dependencies [85573be]
- Updated dependencies [85573be]
- Updated dependencies [47953b1]
  - @universal-middleware/core@0.7.0
  - @universal-middleware/srvx@0.3.0
  - @universal-middleware/hono@0.6.0
  - @universal-middleware/express@0.6.0
  - @universal-middleware/fastify@0.7.0
  - @universal-middleware/h3@0.6.0
  - @universal-middleware/elysia@0.9.0
  - @universal-middleware/hattip@0.6.0
  - @universal-middleware/node@0.2.9

## 0.4.37

### Patch Changes

- Updated dependencies [0f9f2cf]
  - @universal-middleware/elysia@0.8.0

## 0.4.36

### Patch Changes

- d1363db: The packages that the published files import, at runtime or only in their types, are declared as peer dependencies: each adapter's framework (optional for type-only packages such as `@cloudflare/workers-types`), and for compress and sirv the frameworks of their per-server entries, all optional. The Vercel adapter no longer installs `@universal-middleware/express`, which it only needs for types; it and the other adapter packages it references are optional peers.
- 967b047: The packages declare `engines.node: ">=22"`, the versions they are built for and tested on. Node 20 reached its end of life in April 2026; package managers now warn when installing on it.
- eca2954: Framework peer dependencies accept the whole major version (`hono ^4`, `fastify ^5`, `h3 ^1`, `elysia ^1`, `@webroute/route ^0.8`, `@cloudflare/workers-types ^4 || ^5`) instead of the latest release when the package was built (`hono ^4.13.13`, `@cloudflare/workers-types ^5.20261004.1`, …), which gave apps on an older minor an unmet peer warning.
- bbe2ee8: The bundler plugin recognizes `handler` and `middleware` files and strips `outbase` with Windows path separators, where its patterns expected two backslashes instead of one. The Vercel adapter's srvx Node handler creates its request adapter once instead of on every request.
- eca2954: The Vercel adapter no longer declares `express` as a peer dependency: none of its published files import it, only `@universal-middleware/express`. It required `^5.2.1`, so an Express 4 app got an unmet peer warning, although the adapter works with both.
- Updated dependencies [aa3d958]
- Updated dependencies [7d163e4]
- Updated dependencies [a67d495]
- Updated dependencies [d1363db]
- Updated dependencies [967b047]
- Updated dependencies [a8c7d38]
- Updated dependencies [bbe2ee8]
- Updated dependencies [3953127]
- Updated dependencies [e0215e0]
- Updated dependencies [92a3206]
- Updated dependencies [6f3d3dc]
- Updated dependencies [b038980]
- Updated dependencies [6f3d3dc]
- Updated dependencies [936456e]
- Updated dependencies [6f3d3dc]
- Updated dependencies [94a8ea6]
- Updated dependencies [6f3d3dc]
- Updated dependencies [2d36e0d]
- Updated dependencies [92a3206]
- Updated dependencies [01f8ccb]
- Updated dependencies [eca2954]
  - @universal-middleware/core@0.6.1
  - @universal-middleware/express@0.5.2
  - @universal-middleware/fastify@0.6.2
  - @universal-middleware/h3@0.5.2
  - @universal-middleware/hattip@0.5.2
  - @universal-middleware/hono@0.5.2
  - @universal-middleware/srvx@0.2.2
  - @universal-middleware/elysia@0.7.2
  - @universal-middleware/node@0.2.7

## 0.4.35

### Patch Changes

- Updated dependencies [0dc053f]
  - @universal-middleware/core@0.6.0
  - @universal-middleware/express@0.5.1
  - @universal-middleware/h3@0.5.1
  - @universal-middleware/node@0.2.6

## 0.4.34

### Patch Changes

- Updated dependencies [627168a]
  - @universal-middleware/express@0.5.0
  - @universal-middleware/h3@0.5.0

## 0.4.33

### Patch Changes

- Updated dependencies [10e6e5f]
- Updated dependencies [6ca1d6d]
- Updated dependencies [daf1869]
- Updated dependencies [6add5b5]
- Updated dependencies [6bb65ff]
- Updated dependencies [6add5b5]
  - @universal-middleware/core@0.5.0
  - @universal-middleware/express@0.4.32
  - @universal-middleware/node@0.2.5
  - @universal-middleware/h3@0.4.18

## 0.4.32

### Patch Changes

- cd60e02: fix(node): wire request.signal to client disconnect, backpressure
- Updated dependencies [cd60e02]
  - @universal-middleware/node@0.2.0
  - @universal-middleware/express@0.4.27

## 0.4.31

### Patch Changes

- 2f31e30: feat: move node utilities in a dedicated package
- Updated dependencies [2f31e30]
  - @universal-middleware/node@0.1.0
  - @universal-middleware/express@0.4.26

## 0.4.30

### Patch Changes

- f34e0ff: feat: upgrade dependencies
- 18ed30e: fix: dynamically import h3 to avoid bundler warnings
- Updated dependencies [f34e0ff]
  - @universal-middleware/express@0.4.23
  - @universal-middleware/h3@0.4.16
  - @universal-middleware/core@0.4.15

## 0.4.29

### Patch Changes

- 315da75: fix: dynamically import h3

## 0.4.28

### Patch Changes

- 81f8c8b: feat: srvx compat with fetchable syntax

## 0.4.27

### Patch Changes

- ec2d5c3: fix(deps): update all non-major dependencies
- Updated dependencies [c530bb4]
  - @universal-middleware/express@0.4.21

## 0.4.26

### Patch Changes

- ace0429: feat: barrel export for all servers

## 0.4.25

### Patch Changes

- bd1ccc5: feat: /node and /edge exports

## 0.4.24

### Patch Changes

- 0007077: fix: export dedicated /edge and /node modules

## 0.4.23

### Patch Changes

- 4dd534b: fix(deps): update all non-major dependencies
- Updated dependencies [4dd534b]
  - @universal-middleware/core@0.4.11
  - @universal-middleware/express@0.4.19
  - @universal-middleware/h3@0.4.14

## 0.4.22

### Patch Changes

- 55fd228: feat: add srvx support

## 0.4.21

### Patch Changes

- 540b8d8: feat: add srvx support
- Updated dependencies [540b8d8]
  - @universal-middleware/core@0.4.10

## 0.4.20

### Patch Changes

- 253b2f4: fix: dynamically import node:stream
- Updated dependencies [253b2f4]
  - @universal-middleware/express@0.4.19

## 0.4.19

### Patch Changes

- f0ea4c3: feat: declare static context through enhance
- Updated dependencies [f0ea4c3]
  - @universal-middleware/core@0.4.9
  - @universal-middleware/express@0.4.18
  - @universal-middleware/h3@0.4.12

## 0.4.18

### Patch Changes

- 7982e46: feat: new vercel adapters for servers

## 0.4.17

### Patch Changes

- Updated dependencies [bd67eba]
  - @universal-middleware/core@0.4.8
  - @universal-middleware/express@0.4.17

## 0.4.16

### Patch Changes

- Updated dependencies [7ddfafc]
  - @universal-middleware/express@0.4.16

## [0.4.15](https://github.com/magne4000/universal-middleware/compare/vercel-v0.4.14...vercel-v0.4.15) (2025-04-17)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/express bumped to 0.4.15

## [0.4.14](https://github.com/magne4000/universal-middleware/compare/vercel-v0.4.13...vercel-v0.4.14) (2025-04-06)

### Features

- **compress:** compress stream are now flushable ([#144](https://github.com/magne4000/universal-middleware/issues/144)) ([8235847](https://github.com/magne4000/universal-middleware/commit/823584751041516889c7cc7ee077fffc74fa5b04))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.7
    - @universal-middleware/express bumped to 0.4.14

## [0.4.13](https://github.com/magne4000/universal-middleware/compare/vercel-v0.4.12...vercel-v0.4.13) (2025-04-06)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/express bumped to 0.4.13

## [0.4.12](https://github.com/magne4000/universal-middleware/compare/vercel-v0.4.11...vercel-v0.4.12) (2025-04-02)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/express bumped to 0.4.12

## [0.4.11](https://github.com/magne4000/universal-middleware/compare/vercel-v0.4.10...vercel-v0.4.11) (2025-04-01)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/express bumped to 0.4.11

## [0.4.10](https://github.com/magne4000/universal-middleware/compare/vercel-v0.4.9...vercel-v0.4.10) (2025-04-01)

### Bug Fixes

- ensure late errors are forwarded as expected ([#138](https://github.com/magne4000/universal-middleware/issues/138)) ([f37cac7](https://github.com/magne4000/universal-middleware/commit/f37cac764b8b2fe054b297a52bbf12cde7076949))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.6
    - @universal-middleware/express bumped to 0.4.10

## [0.4.9](https://github.com/magne4000/universal-middleware/compare/vercel-v0.4.8...vercel-v0.4.9) (2025-03-26)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.5
    - @universal-middleware/express bumped to 0.4.9

## [0.4.8](https://github.com/magne4000/universal-middleware/compare/vercel-v0.4.7...vercel-v0.4.8) (2025-03-06)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.4
    - @universal-middleware/express bumped to 0.4.8

## [0.4.7](https://github.com/magne4000/universal-middleware/compare/vercel-v0.4.6...vercel-v0.4.7) (2025-03-05)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.3
    - @universal-middleware/express bumped to 0.4.7

## [0.4.6](https://github.com/magne4000/universal-middleware/compare/vercel-v0.4.5...vercel-v0.4.6) (2025-03-05)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/express bumped to 0.4.6

## [0.4.5](https://github.com/magne4000/universal-middleware/compare/vercel-v0.4.4...vercel-v0.4.5) (2025-03-04)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/express bumped to 0.4.5

## [0.4.4](https://github.com/magne4000/universal-middleware/compare/vercel-v0.4.3...vercel-v0.4.4) (2025-03-03)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.2
    - @universal-middleware/express bumped to 0.4.4

## [0.4.3](https://github.com/magne4000/universal-middleware/compare/vercel-v0.4.2...vercel-v0.4.3) (2025-02-27)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/express bumped to 0.4.3

## [0.4.2](https://github.com/magne4000/universal-middleware/compare/vercel-v0.4.1...vercel-v0.4.2) (2025-02-26)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.1
    - @universal-middleware/express bumped to 0.4.2

## [0.4.1](https://github.com/magne4000/universal-middleware/compare/vercel-v0.4.0...vercel-v0.4.1) (2025-02-13)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/express bumped to 0.4.1

## [0.4.0](https://github.com/magne4000/universal-middleware/compare/vercel-v0.3.3...vercel-v0.4.0) (2025-01-21)

### ⚠ BREAKING CHANGES

- drop support for Deno v1

### Features

- Default to 404 when a `UniversalHandler` does not return a Response ([cc44c7c](https://github.com/magne4000/universal-middleware/commit/cc44c7cc1ef6f29df278ddabc093b4225b7e7bd5))
- Universal Router support for most adapters ([cc44c7c](https://github.com/magne4000/universal-middleware/commit/cc44c7cc1ef6f29df278ddabc093b4225b7e7bd5))
- update Deno support ([cc44c7c](https://github.com/magne4000/universal-middleware/commit/cc44c7cc1ef6f29df278ddabc093b4225b7e7bd5))

### Bug Fixes

- **deps:** update all non-major dependencies ([#88](https://github.com/magne4000/universal-middleware/issues/88)) ([105940c](https://github.com/magne4000/universal-middleware/commit/105940c4f2527370f4ccdd69651a1dee9a8c2a8c))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.4.0
    - @universal-middleware/express bumped to 0.4.0

## [0.3.3](https://github.com/magne4000/universal-middleware/compare/vercel-v0.3.2...vercel-v0.3.3) (2024-12-09)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.3.3
    - @universal-middleware/express bumped to 0.3.3

## [0.3.2](https://github.com/magne4000/universal-middleware/compare/vercel-v0.3.1...vercel-v0.3.2) (2024-12-09)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.3.2
    - @universal-middleware/express bumped to 0.3.2

## [0.3.1](https://github.com/magne4000/universal-middleware/compare/vercel-v0.3.0...vercel-v0.3.1) (2024-12-04)

### Features

- document runtime and add adapter specific properties ([203febf](https://github.com/magne4000/universal-middleware/commit/203febfec402d095a443b21255a8c2d4fa99fcab))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.3.1
    - @universal-middleware/express bumped to 0.3.1

## [0.3.0](https://github.com/magne4000/universal-middleware/compare/vercel-v0.2.0...vercel-v0.3.0) (2024-11-28)

### ⚠ BREAKING CHANGES

- add Context typings to VercelNodeHandler and VercelEdgeHandler

### Features

- add the ability to `pipe` adapter middlewares in addition to universal ones ([#66](https://github.com/magne4000/universal-middleware/issues/66)) ([28332e3](https://github.com/magne4000/universal-middleware/commit/28332e3e2bc3c2730191655ae77f56ab6a33d771))

## [0.2.0-beta](https://github.com/magne4000/universal-middleware/compare/vercel-v0.1.2-beta...vercel-v0.2.0-beta) (2024-11-28)

### ⚠ BREAKING CHANGES

- add Context typings to VercelNodeHandler and VercelEdgeHandler

### Features

- add the ability to `pipe` adapter middlewares in addition to universal ones ([#66](https://github.com/magne4000/universal-middleware/issues/66)) ([28332e3](https://github.com/magne4000/universal-middleware/commit/28332e3e2bc3c2730191655ae77f56ab6a33d771))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.3.0
    - @universal-middleware/express bumped to 0.3.0

## [0.1.2-beta](https://github.com/magne4000/universal-middleware/compare/vercel-v0.1.1-beta...vercel-v0.1.2-beta) (2024-11-27)

### Features

- Add `vercel-edge` and `vercel-node` support ([f0b33f8](https://github.com/magne4000/universal-middleware/commit/f0b33f8fcb751d50f7062f4b450b7a2c30d9a460))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @universal-middleware/core bumped to 0.2.14
    - @universal-middleware/express bumped to 0.2.10

## [0.1.1-beta](https://github.com/magne4000/universal-middleware/compare/vercel-v0.1.0...vercel-v0.1.1-beta) (2024-11-19)

### Features

- extract params from URL ([97674fa](https://github.com/magne4000/universal-middleware/commit/97674fac7360aaff40333df09f6ca13feae6e00a))
- vercel adapter ([fa3932c](https://github.com/magne4000/universal-middleware/commit/fa3932cde779207fa2b72e529470337894062600))

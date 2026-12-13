# Changelog

## 0.2.1

### Patch Changes

- b694858: Peer dependency ranges are now optimistic (`>=` instead of `^`), so a new major version of a framework, such as Hono 5, no longer triggers an unmet peer dependency.
- Updated dependencies [b694858]
  - @universal-middleware/core@0.7.3

## 0.2.0

### Minor Changes

- 4eb9f91: **BREAKING CHANGE:** the `h3` exports target h3 v2 (`h3@^2`), as `@universal-middleware/h3` now does. `createNodeHandler` and `createEdgeHandler` from `@universal-middleware/vercel/h3` take an h3 v2 app.

### Patch Changes

- Updated dependencies [4eb9f91]
  - @universal-middleware/core@0.7.1

## 0.1.31

### Patch Changes

- f31adbc: compress and sirv bundle the Universal Middleware packages they build on again, so they load under a strict resolver such as Yarn PnP, which refused those imports. The published compress 0.2.38 imported `@universal-middleware/core` and `@universal-middleware/elysia`, and sirv 0.1.30 imported `@universal-middleware/express`, without declaring them, because the release packed them while those packages were being rebuilt.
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

## 0.1.30

### Patch Changes

- d1363db: The packages that the published files import, at runtime or only in their types, are declared as peer dependencies: each adapter's framework (optional for type-only packages such as `@cloudflare/workers-types`), and for compress and sirv the frameworks of their per-server entries, all optional. The Vercel adapter no longer installs `@universal-middleware/express`, which it only needs for types; it and the other adapter packages it references are optional peers.
- 967b047: The packages declare `engines.node: ">=22"`, the versions they are built for and tested on. Node 20 reached its end of life in April 2026; package managers now warn when installing on it.
- eca2954: Framework peer dependencies accept the whole major version (`hono ^4`, `fastify ^5`, `h3 ^1`, `elysia ^1`, `@webroute/route ^0.8`, `@cloudflare/workers-types ^4 || ^5`) instead of the latest release when the package was built (`hono ^4.13.13`, `@cloudflare/workers-types ^5.20261004.1`, …), which gave apps on an older minor an unmet peer warning.
- ab96dd1: Importing an adapter entry such as `@universal-middleware/sirv/hono` works again: its JS and types no longer import `universal-middleware`, which was only a devDependency.
- Updated dependencies [aa3d958]
- Updated dependencies [7d163e4]
- Updated dependencies [967b047]
- Updated dependencies [a8c7d38]
- Updated dependencies [3953127]
- Updated dependencies [6f3d3dc]
- Updated dependencies [eca2954]
  - @universal-middleware/core@0.6.1

## 0.1.29

### Patch Changes

- Updated dependencies [0dc053f]
  - @universal-middleware/core@0.6.0

## 0.1.28

### Patch Changes

- Updated dependencies [10e6e5f]
- Updated dependencies [6bb65ff]
  - @universal-middleware/core@0.5.0

## 0.1.27

### Patch Changes

- 5421dcd: fix(sirv): correct range, encoding, and dev-mode edge cases

  A backwards range (`bytes=5-2`) is ignored and the full file served (RFC 9110
  §14.2) instead of answering 416, which is now reserved for ranges past EOF.
  `Accept-Encoding` negotiation honors the `*` wildcard (an explicit coding still
  overrides it) and treats a valueless `q` as acceptable. And a missing directory
  in `dev` mode no longer throws at construction, so a watch/lazy build that
  produces the directory later can start.

- 0b3434e: fix(sirv): honor `q=0` in `Accept-Encoding` as a refusal
- 4335388: fix(sirv): apply the dotfile policy in `dev` mode and contain symlinks
- 1a1efa6: fix(sirv): send the requested byte range instead of the whole file
- ba7c8a6: fix(sirv): honor `If-Modified-Since` and answer 304 with its validators

## 0.1.26

### Patch Changes

- cd60e02: fix(node): wire request.signal to client disconnect, backpressure

## 0.1.25

### Patch Changes

- f34e0ff: feat: upgrade dependencies

## 0.1.24

### Patch Changes

- 1c47f1b: fix: do not serve top-level files that begin with the directory name

## 0.1.23

### Patch Changes

- 82213e1: fix(express): better `req` and `res` typing

## 0.1.22

### Patch Changes

- 4dd534b: fix(deps): update all non-major dependencies

## 0.1.21

### Patch Changes

- 540b8d8: feat: add srvx support

## [0.1.20](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.19...sirv-v0.1.20) (2025-04-17)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/express bumped to 0.4.15
    - universal-middleware bumped to 0.6.20

## [0.1.19](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.18...sirv-v0.1.19) (2025-04-06)

### Features

- **compress:** compress stream are now flushable ([#144](https://github.com/magne4000/universal-middleware/issues/144)) ([8235847](https://github.com/magne4000/universal-middleware/commit/823584751041516889c7cc7ee077fffc74fa5b04))

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.4.7
    - @universal-middleware/express bumped to 0.4.14
    - universal-middleware bumped to 0.6.19

## [0.1.18](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.17...sirv-v0.1.18) (2025-04-06)

### Features

- add support for express@5 ([#145](https://github.com/magne4000/universal-middleware/issues/145)) ([2d8703e](https://github.com/magne4000/universal-middleware/commit/2d8703e1ccc5e558c0dfb8a5bc70c4da00dd2c29))

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/express bumped to 0.4.13
    - universal-middleware bumped to 0.6.18

## [0.1.17](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.16...sirv-v0.1.17) (2025-04-03)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.17

## [0.1.16](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.15...sirv-v0.1.16) (2025-04-02)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/express bumped to 0.4.12
    - universal-middleware bumped to 0.6.16

## [0.1.15](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.14...sirv-v0.1.15) (2025-04-01)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/express bumped to 0.4.11
    - universal-middleware bumped to 0.6.15

## [0.1.14](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.13...sirv-v0.1.14) (2025-04-01)

### Bug Fixes

- ensure late errors are forwarded as expected ([#138](https://github.com/magne4000/universal-middleware/issues/138)) ([f37cac7](https://github.com/magne4000/universal-middleware/commit/f37cac764b8b2fe054b297a52bbf12cde7076949))

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.4.6
    - @universal-middleware/express bumped to 0.4.10
    - universal-middleware bumped to 0.6.14

## [0.1.13](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.12...sirv-v0.1.13) (2025-03-26)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.4.5
    - @universal-middleware/express bumped to 0.4.9
    - universal-middleware bumped to 0.6.13

## [0.1.12](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.11...sirv-v0.1.12) (2025-03-06)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.4.4
    - @universal-middleware/express bumped to 0.4.8
    - universal-middleware bumped to 0.6.12

## [0.1.11](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.10...sirv-v0.1.11) (2025-03-05)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.4.3
    - @universal-middleware/express bumped to 0.4.7
    - universal-middleware bumped to 0.6.11

## [0.1.10](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.9...sirv-v0.1.10) (2025-03-05)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/express bumped to 0.4.6
    - universal-middleware bumped to 0.6.10

## [0.1.9](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.8...sirv-v0.1.9) (2025-03-04)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/express bumped to 0.4.5
    - universal-middleware bumped to 0.6.9

## [0.1.8](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.7...sirv-v0.1.8) (2025-03-04)

### Bug Fixes

- **h3:** memoize request ([7bc79af](https://github.com/magne4000/universal-middleware/commit/7bc79af17c716152d54b72b83c795fb5ccf92ddd))

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.8

## [0.1.7](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.6...sirv-v0.1.7) (2025-03-04)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.7

## [0.1.6](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.5...sirv-v0.1.6) (2025-03-04)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.6

## [0.1.5](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.4...sirv-v0.1.5) (2025-03-04)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - universal-middleware bumped to 0.6.5

## [0.1.4](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.3...sirv-v0.1.4) (2025-03-03)

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/core bumped to 0.4.2
    - @universal-middleware/express bumped to 0.4.4
    - universal-middleware bumped to 0.6.4

## [0.1.3](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.2...sirv-v0.1.3) (2025-02-27)

### Bug Fixes

- **sirv:** do not fallback to 404 by default ([d72f086](https://github.com/magne4000/universal-middleware/commit/d72f0860287e52f69908832cdaaac8090611cab8))

### Dependencies

- The following workspace dependencies were updated
  - devDependencies
    - @universal-middleware/express bumped to 0.4.3
    - universal-middleware bumped to 0.6.3

## [0.1.2](https://github.com/magne4000/universal-middleware/compare/sirv-v0.1.1...sirv-v0.1.2) (2025-02-27)

### Features

- `@universal-middleware/sirv` ([#113](https://github.com/magne4000/universal-middleware/issues/113)) ([033c35f](https://github.com/magne4000/universal-middleware/commit/033c35f5b83c41cbfdb608a99e843335befa9311))

### Bug Fixes

- **sirv:** middleware signature ([55d2053](https://github.com/magne4000/universal-middleware/commit/55d2053acd89c06edde920858ac7f648abab18bf))

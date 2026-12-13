---
"@universal-middleware/cloudflare": patch
"@universal-middleware/elysia": patch
"@universal-middleware/fastify": patch
"@universal-middleware/h3": patch
"@universal-middleware/hattip": patch
"@universal-middleware/hono": patch
"@universal-middleware/vercel": patch
"@universal-middleware/webroute": patch
"@universal-middleware/compress": patch
"@universal-middleware/core": patch
"@universal-middleware/sirv": patch
---

Peer dependency ranges are now optimistic (`>=` instead of `^`), so a new major version of a framework, such as Hono 5, no longer triggers an unmet peer dependency.

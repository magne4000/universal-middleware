---
"@universal-middleware/express": patch
---

A request body over 1 MiB read by a middleware with a body method or `request.clone()` now reaches the next Express handler whole. A body streamed directly from `request.body` still stops at 1 MiB.

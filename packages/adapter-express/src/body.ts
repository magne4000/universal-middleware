import type { ServerResponse } from "node:http";
import { requestSymbol } from "./const.js";
import type { DecoratedRequest } from "./types.js";

// A body the middleware streams goes back only up to this, so that a streamed upload isn't held in memory
const MAX_LENT_BYTES = 1024 * 1024;
// These keep the whole body in memory themselves, so it is held whole for them; a clone only until the original is read
const BUFFERED_READS = ["arrayBuffer", "blob", "bytes", "clone", "formData", "json", "text"] as const;

let warned = false;

// On the request rather than in a map: a request whose body nobody reads costs nothing
const lentSymbol = Symbol("universal-middleware.lentBody");
type LentRequest = DecoratedRequest & { [lentSymbol]?: LentBody };

/**
 * Create the `Request` for `req`. Its body reads the Node request lazily and without ending it, so that
 * `handBodyBack` can put what the middleware read back for the next Express handler.
 */
export function adaptLendingBody(
  adapt: (req: DecoratedRequest, res: ServerResponse) => Request,
  req: LentRequest,
  res: ServerResponse,
): Request {
  // No body, as in `@universal-middleware/node`'s `convertBody`
  if (req.method === "GET" || req.method === "HEAD") return adapt(req, res);
  // Already parsed: into `rawBody` before Express (Google Cloud Functions), or by a body parser such as `express.json()`
  if (req.rawBody !== undefined || req.readableEnded) {
    // A lend left unread would read an empty body: the next `Request` gets the parsed one instead
    if (req[lentSymbol]) {
      req[lentSymbol] = undefined;
      delete req[requestSymbol];
    }
    return adapt(req, res);
  }
  // An earlier middleware left its lend unread: its `Request` still applies
  if (req[lentSymbol]) return adapt(req, res);

  const lend = new LentBody(req);
  req[lentSymbol] = lend;
  req.rawBody = new ReadableStream<Uint8Array>(lend, { highWaterMark: 0 });
  try {
    return lend.watch(adapt(req, res));
  } finally {
    req.rawBody = undefined;
  }
}

/** Make the bytes a middleware read readable again on the Node request. */
export function handBodyBack(req: LentRequest): void {
  req[lentSymbol]?.handBack();
}

/** The middleware answered: its answer owns the body, so nothing is held for the next handler. */
export function releaseBody(req: LentRequest): void {
  req[lentSymbol]?.release();
}

/** A handler answers, so it never hands back more than a streamed body's 1 MiB, whatever it reads with. */
export function capBody(req: LentRequest): void {
  req[lentSymbol]?.cap();
}

// `complete` is only set by Node's HTTP parser, not on `connectToWeb`'s synthetic request
// biome-ignore lint/suspicious/noExplicitAny: Node's own flag, also read by common.ts
const hasEnded = (req: DecoratedRequest) => req.complete || (req as any)._readableState?.ended === true;

// The underlying source of the body stream: one object per request, its methods on the prototype
class LentBody implements UnderlyingDefaultSource<Uint8Array> {
  private held: Buffer[] | undefined = [];
  private heldBytes = 0;
  private buffered = false;
  private cloned = false;
  private capped = false;
  private request: Request | undefined;
  private cut = false;
  private touched = false;
  private cancelled = false;
  private wanted = false;
  private controller!: ReadableStreamDefaultController<Uint8Array>;
  // Bound on the first read: most requests never read the body
  private drain!: () => void;
  private onError!: (err: Error) => void;

  constructor(private readonly req: LentRequest) {}

  watch(request: Request): Request {
    this.request = request;
    for (const name of BUFFERED_READS) {
      const read = request[name] as (...args: unknown[]) => unknown;
      // Configurable: core's `keepBody()` redefines them
      Object.defineProperty(request, name, {
        configurable: true,
        value: (...args: unknown[]) => {
          if (name === "clone") this.cloned = true;
          else this.buffered = true;
          return read.apply(request, args);
        },
      });
    }
    return request;
  }

  start(controller: ReadableStreamDefaultController<Uint8Array>) {
    this.controller = controller;
  }

  pull() {
    this.wanted = true;
    if (!this.touched) {
      this.touched = true;
      this.drain = () => this.read();
      this.onError = (err) => this.controller.error(err);
      this.req.on("readable", this.drain);
      this.req.on("error", this.onError);
    }
    this.read();
  }

  // A cancelled body can't be read again: the next middleware needs a new `Request`
  cancel() {
    this.cancelled = true;
    this.wanted = false;
  }

  // `read(n)` never reads past the last byte, so Node doesn't emit "end" and the data can go back. `n` stays within
  // `readableHighWaterMark`, which Node would otherwise raise, letting the buffer grow with the sender.
  private read() {
    const { req, controller } = this;
    if (!this.wanted) return;
    if (req.readableLength > 0) {
      const chunk = req.read(Math.min(req.readableLength, req.readableHighWaterMark)) as Buffer;
      this.heldBytes += chunk.byteLength;
      // A hold with a hole must never go back, so a dropped hold stays dropped
      if (this.held && this.heldBytes > MAX_LENT_BYTES && this.streamed()) {
        this.held = undefined;
        this.cut = true;
      }
      this.held?.push(chunk);
      this.wanted = false;
      controller.enqueue(chunk);
    } else if (hasEnded(req)) {
      this.wanted = false;
      controller.close();
    }
  }

  // Read through `request.body`, the original once cloned, or for a handler
  private streamed() {
    return this.capped || (!this.buffered && (!this.cloned || this.request?.bodyUsed === true));
  }

  cap() {
    this.capped = true;
  }

  release() {
    this.held = undefined;
    this.request = undefined;
  }

  handBack() {
    const capped = this.capped;
    // A handler that answered nothing left the body unread: the cap mustn't reach a middleware after it
    this.capped = false;
    if (!this.touched && !this.cancelled) return;
    const { req } = this;
    req[lentSymbol] = undefined;
    if (this.touched) {
      req.off("readable", this.drain);
      req.off("error", this.onError);
    }
    // The next middleware gets a new `Request` over the restored body
    delete req[requestSymbol];
    // Last chunk first, each to the front: the body isn't copied
    if (this.held) for (let i = this.held.length - 1; i >= 0; i--) req.unshift(this.held[i]);
    else if (this.cut && !warned) {
      console.warn(
        capped
          ? "A universal handler read more than 1 MiB of the request body and passed the request on, " +
              "so the next Express handler gets the body empty or cut short."
          : "A universal middleware streamed more than 1 MiB of `request.body` and passed the request on, " +
              "so the next Express handler gets the body empty or cut short. Read it with a body method such as " +
              "`request.arrayBuffer()`, or stream `request.clone()`, to pass it on whole.",
      );
      warned = true;
    }
    this.held = undefined;
    this.request = undefined;
    // A read pending or started later would never settle: no bytes feed it anymore
    this.controller.error(new Error("The request body must be read before the middleware returns."));
  }
}

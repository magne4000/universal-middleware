import { createHash, randomBytes } from "node:crypto";
import type { Server, ServerResponse } from "node:http";
import { type AddressInfo, connect } from "node:net";
import { Readable } from "node:stream";
import { enhance, type UniversalHandler, type UniversalMiddleware } from "@universal-middleware/core";
import express from "express";
import { afterEach, describe, expect, it, vi } from "vitest";
import { adaptLendingBody } from "../src/body.js";
import { apply, connectToWeb, createHandler, createMiddleware } from "../src/index.js";
import type { DecoratedRequest } from "../src/types.js";

// A universal middleware that reads the body and passes the request on must not
// leave the next Express handler with an empty body.

let server: Server | undefined;

afterEach(() => {
  server?.close();
  server = undefined;
});

const readsBody: UniversalMiddleware = async (request) => {
  if (request.method === "POST") await request.text();
};

function postJson(url: string, body: unknown): Promise<Response> {
  return fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(3000),
  });
}

async function start(
  setup: (app: express.Express) => void,
  middlewares = [readsBody],
  before?: (app: express.Express) => void,
  mount: (app: express.Express, middlewares: UniversalMiddleware[]) => void = apply,
): Promise<string> {
  const app = express();
  before?.(app);
  mount(app, middlewares);
  setup(app);
  const s = await new Promise<Server>((resolve) => {
    const listening = app.listen(0, () => resolve(listening));
  });
  server = s;
  return `http://localhost:${(s.address() as AddressInfo).port}`;
}

describe("body read by a universal middleware", () => {
  it("reaches express.json() after two middlewares each read a multi-chunk body", async () => {
    const seen: number[] = [];
    const reads: UniversalMiddleware = async (request) => {
      seen.push((await request.text()).length);
    };
    const url = await start(
      (app) =>
        app.post("/echo", express.json({ limit: "1mb" }), (req, res) => res.json({ length: req.body.big.length })),
      [reads, reads],
    );
    const res = await postJson(`${url}/echo`, { big: "x".repeat(200_000) });
    expect(await res.json()).toEqual({ length: 200_000 });
    expect(seen).toEqual([200_010, 200_010]);
  });

  it("leaves a body that was already parsed into rawBody alone", async () => {
    const seen: string[] = [];
    const reads: UniversalMiddleware = async (request) => {
      seen.push(await request.text());
    };
    const url = await start(
      (app) => app.post("/echo", (_req, res) => res.end()),
      [reads],
      (app) =>
        app.use((req, _res, next) => {
          Object.assign(req, { rawBody: Buffer.from("parsed earlier") });
          next();
        }),
    );
    await postJson(`${url}/echo`, { a: 1 });
    expect(seen).toEqual(["parsed earlier"]);
  });

  it("reaches a universal handler after a middleware read it", async () => {
    const url = await start((app) =>
      app.post("/echo", createHandler(() => async (request) => new Response(await request.text()))()),
    );
    const res = await postJson(`${url}/echo`, { a: 1 });
    expect(await res.text()).toBe('{"a":1}');
  });

  it("answers with a Response built from a body the middleware already started reading", async () => {
    const forwards: UniversalMiddleware = (request) => new Response(request.body?.pipeThrough(new TransformStream()));
    const url = await start((app) => app.post("/echo", (_req, res) => res.end()), [forwards]);
    const big = "x".repeat(3_000_000);
    const res = await fetch(`${url}/echo`, { method: "POST", body: big, signal: AbortSignal.timeout(3000) });
    expect((await res.text()).length).toBe(big.length);
  });

  it("reaches express.json() after a middleware that cancelled the body", async () => {
    const cancels: UniversalMiddleware = async (request) => {
      if (request.method === "POST") await request.body?.cancel();
    };
    const url = await start((app) => app.post("/echo", express.json(), (req, res) => res.json(req.body)), [cancels]);
    const res = await postJson(`${url}/echo`, { a: 1 });
    expect(await res.json()).toEqual({ a: 1 });
  });

  it("gives the next middleware a readable body after one cancelled it without reading", async () => {
    const cancels: UniversalMiddleware = async (request) => {
      if (request.method === "POST") await request.body?.cancel();
    };
    const seen: string[] = [];
    const reads: UniversalMiddleware = async (request) => {
      if (request.method === "POST") seen.push(await request.text());
    };
    const url = await start(
      (app) => app.post("/echo", express.json(), (req, res) => res.json(req.body)),
      [cancels, reads],
    );
    const res = await postJson(`${url}/echo`, { a: 1 });
    expect(await res.json()).toEqual({ a: 1 });
    expect(seen).toEqual(['{"a":1}']);
  });

  it("hands the whole body to an error handler after a middleware read part of it and threw", async () => {
    const readsOneChunkAndThrows: UniversalMiddleware = async (request) => {
      if (request.method !== "POST") return;
      await request.body?.getReader().read();
      throw new Error("boom");
    };
    const url = await start(
      (app) => {
        app.post("/echo", (_req, res) => res.end());
        app.use((_err: Error, req: express.Request, res: express.Response, _next: express.NextFunction) => {
          let length = 0;
          req.on("data", (chunk: Buffer) => {
            length += chunk.byteLength;
          });
          req.on("end", () => res.json({ length }));
        });
      },
      [readsOneChunkAndThrows],
    );
    const res = await postJson(`${url}/echo`, { big: "x".repeat(200_000) });
    expect(await res.json()).toEqual({ length: 200_010 });
  });

  it("reaches express.json() when only a later middleware reads the body", async () => {
    const ignores: UniversalMiddleware = async () => {};
    const url = await start(
      (app) => app.post("/echo", express.json(), (req, res) => res.json(req.body)),
      [ignores, readsBody],
    );
    const res = await postJson(`${url}/echo`, { a: 1 });
    expect(await res.json()).toEqual({ a: 1 });
  });

  it("keeps one Request across middlewares that don't read the body", async () => {
    const warnings: string[] = [];
    const onWarning = (w: Error) => warnings.push(w.name);
    process.on("warning", onWarning);
    const seen: Request[] = [];
    const ignores: UniversalMiddleware = async (request) => {
      seen.push(request);
    };
    const url = await start((app) => app.get("/", (_req, res) => res.send("ok")), Array(12).fill(ignores));
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    process.off("warning", onWarning);
    expect(res.status).toBe(200);
    expect(warnings).not.toContain("MaxListenersExceededWarning");
    expect(new Set(seen).size).toBe(1);
  });

  it("reaches a universal handler after express.json() when a middleware before the parser left it unread", async () => {
    const ignores: UniversalMiddleware = async () => {};
    const url = await start(
      (app) =>
        app.post(
          "/echo",
          express.json(),
          createHandler(() => async (request) => Response.json(await request.json()))(),
        ),
      [ignores],
    );
    const res = await postJson(`${url}/echo`, { a: 1 });
    expect(await res.json()).toEqual({ a: 1 });
  });

  it("aborts the request signal when the client leaves, without piling up listeners, after middlewares read the body", async () => {
    const warnings: string[] = [];
    const onWarning = (w: Error) => warnings.push(w.name);
    process.on("warning", onWarning);
    const reached = Promise.withResolvers<void>();
    const aborted = Promise.withResolvers<void>();
    const reads: UniversalMiddleware = async (request) => {
      await request.text();
    };
    const url = await start(
      (app) =>
        app.post(
          "/wait",
          createHandler(() => async (request) => {
            reached.resolve();
            await new Promise((resolve) => request.signal.addEventListener("abort", resolve, { once: true }));
            aborted.resolve();
            return new Response("too late");
          })(),
        ),
      Array(12).fill(reads),
    );
    const ctrl = new AbortController();
    const pending = fetch(`${url}/wait`, { method: "POST", body: "abc", signal: ctrl.signal }).catch(() => undefined);
    await reached.promise;
    ctrl.abort();
    await pending;
    // Times out if the signal of the Request made again for the handler never aborts
    await aborted.promise;
    process.off("warning", onWarning);
    expect(warnings).not.toContain("MaxListenersExceededWarning");
  });

  it("reaches express.json() through connectToWeb's synthetic request", async () => {
    const app = express();
    apply(app, [readsBody]);
    app.post("/echo", express.json(), (req, res) => res.json(req.body));
    const res = await connectToWeb(app)(
      new Request("http://localhost/echo", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ a: 1 }),
      }),
    );
    expect(await res?.json()).toEqual({ a: 1 });
  });

  it("reads a buffer larger than the request's high-water mark without raising it", async () => {
    const req = Object.assign(new Readable({ highWaterMark: 16, read() {} }), { method: "POST" }) as DecoratedRequest;
    req.push(Buffer.alloc(100));
    const request = adaptLendingBody(
      (r) => new Request("http://localhost/", { method: "POST", body: r.rawBody, duplex: "half" } as RequestInit),
      req,
      {} as ServerResponse,
    );
    const { value } = (await request.body?.getReader().read()) ?? {};
    expect(value?.byteLength).toBe(16);
    expect(req.readableHighWaterMark).toBe(16);
  });

  it("reaches express.json() with a body over 1 MiB that a middleware read", async () => {
    const url = await start((app) =>
      app.post("/big", express.json({ limit: "10mb" }), (req, res) => res.json({ length: req.body.big.length })),
    );
    const res = await postJson(`${url}/big`, { big: "x".repeat(2 * 1024 * 1024) });
    expect(await res.json()).toEqual({ length: 2 * 1024 * 1024 });
  });

  it("warns once that the next handler gets a body streamed past 1 MiB cut short, and not at 1 MiB", async () => {
    // A copy of the adapter that no earlier test made warn
    vi.resetModules();
    const fresh = await import("../src/index.js");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const streams: UniversalMiddleware = async (request) => {
      if (request.method === "POST") for await (const _ of request.body as ReadableStream<Uint8Array>);
    };
    try {
      const url = await start((app) => {
        fresh.apply(app, [streams]);
        app.post("/big", (_req, res) => res.send("ok"));
      }, []);
      const post = (size: number) =>
        fetch(`${url}/big`, { method: "POST", body: new Uint8Array(size), signal: AbortSignal.timeout(3000) });
      await post(1024 * 1024);
      expect(warn).not.toHaveBeenCalled();
      await post(1024 * 1024 + 1);
      await post(1024 * 1024 + 1);
      expect(warn).toHaveBeenCalledTimes(1);
    } finally {
      warn.mockRestore();
    }
  });

  it("rejects a read left pending when the middleware returns, and still hands the body back", async () => {
    const outcome = Promise.withResolvers<string>();
    const forgets: UniversalMiddleware = (request) => {
      if (request.method === "POST") request.text().catch((err: Error) => outcome.resolve(err.message));
    };
    const url = await start((app) => app.post("/echo", express.json(), (req, res) => res.json(req.body)), [forgets]);
    const res = await postJson(`${url}/echo`, { a: 1 });
    expect(await res.json()).toEqual({ a: 1 });
    expect(await outcome.promise).toBe("The request body must be read before the middleware returns.");
  });

  it("rejects the middleware's read when the client aborts the upload", async () => {
    const reading = Promise.withResolvers<void>();
    const outcome = Promise.withResolvers<string>();
    const reads: UniversalMiddleware = async (request) => {
      const text = request.text();
      reading.resolve();
      await text.then(
        () => outcome.resolve("read"),
        () => outcome.resolve("rejected"),
      );
    };
    const url = await start((app) => app.post("/echo", (_req, res) => res.end()), [reads]);
    const socket = connect(Number(new URL(url).port), "localhost");
    socket.write("POST /echo HTTP/1.1\r\nhost: x\r\ncontent-length: 100\r\n\r\n12345");
    await reading.promise;
    socket.destroy();
    expect(await outcome.promise).toBe("rejected");
  });

  it("doesn't enqueue on a closed stream when the body arrives after a pending read was cancelled", async () => {
    const uncaught: Error[] = [];
    const onUncaught = (err: Error) => uncaught.push(err);
    process.on("uncaughtException", onUncaught);
    try {
      const cancelled = Promise.withResolvers<void>();
      const bodyArrived = Promise.withResolvers<void>();
      const cancels: UniversalMiddleware = async (request, _context, runtime) => {
        if (request.method !== "POST" || !request.body || runtime.adapter !== "express") return;
        const { req } = runtime;
        // The pending read makes the lend listen for "readable": cancel only once it does
        const listening = Promise.withResolvers<void>();
        const onListener = (event: string | symbol) => {
          if (event === "readable") listening.resolve();
        };
        req.on("newListener", onListener);
        const reader = request.body.getReader();
        reader.read().catch(() => {});
        await listening.promise;
        req.off("newListener", onListener);
        // Prepended, so it runs before the lend's listener in the same emit
        req.prependOnceListener("readable", () => bodyArrived.resolve());
        await reader.cancel();
        cancelled.resolve();
        await bodyArrived.promise;
      };
      const url = await start((app) => app.post("/echo", express.json(), (req, res) => res.json(req.body)), [cancels]);
      const socket = connect(Number(new URL(url).port), "localhost");
      const responded = Promise.withResolvers<void>();
      let response = "";
      socket.on("data", (chunk) => {
        response += chunk;
        if (response.includes('{"a":1}')) responded.resolve();
      });
      socket.write("POST /echo HTTP/1.1\r\nhost: x\r\ncontent-type: application/json\r\ncontent-length: 7\r\n\r\n");
      await cancelled.promise;
      socket.write('{"a":1}');
      // The lend's listener ran in the same emit as the one that resolved this: it must not have thrown
      await bodyArrived.promise;
      expect(uncaught).toEqual([]);
      // The next handler still gets the body; times out otherwise
      await responded.promise;
      socket.destroy();
    } finally {
      process.off("uncaughtException", onUncaught);
    }
  });
});

// A positive-order middleware runs after an earlier one answered: the answer must still own the body it streams
describe("an answer that streams the request body, with a middleware after it", () => {
  const echoes: Record<string, UniversalMiddleware> = {
    untouched: (request) => new Response(request.body),
    "partly read": async (request) => {
      const reader = (request.body as ReadableStream<Uint8Array>).getReader();
      const first = await reader.read();
      return new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            if (first.value) controller.enqueue(first.value);
          },
          async pull(controller) {
            const { done, value } = await reader.read();
            if (done) controller.close();
            else controller.enqueue(value);
          },
        }),
      );
    },
  };
  const late = enhance(
    () => async (response: Response) => {
      const headers = new Headers(response.headers);
      headers.delete("content-length");
      return new Response(`late(${await response.text()})`, { status: response.status, headers });
    },
    { name: "late", order: 100 },
  );

  it.each(Object.keys(echoes))("sends the body, %s, through the later response function", async (name) => {
    const url = await start(() => {}, [echoes[name], late]);
    const res = await postJson(`${url}/echo`, { a: 1 });
    expect(await res.text()).toBe('late({"a":1})');
  });
});

describe("a body over 1 MiB that a middleware read through a body method or a clone", () => {
  const MiB = 1024 * 1024;
  const sha = (data: string | Uint8Array | ArrayBuffer) =>
    createHash("sha256")
      .update(typeof data === "string" ? data : new Uint8Array(data))
      .digest("hex");
  // Not repeating, so that chunks handed back out of order change the hash
  const filler = (size: number) =>
    randomBytes(Math.ceil(size / 2))
      .toString("hex")
      .slice(0, size);
  const post = (url: string, body: string, type = "application/octet-stream") =>
    fetch(`${url}/in`, {
      method: "POST",
      headers: { "content-type": type },
      body,
      signal: AbortSignal.timeout(10_000),
    });
  const hashesBody = (app: express.Express) =>
    app.post("/in", express.raw({ limit: "10mb", type: () => true }), (req, res) => res.send(sha(req.body)));
  const countsBody = (app: express.Express) =>
    app.post("/in", async (req, res) => {
      let length = 0;
      for await (const chunk of req) length += chunk.byteLength;
      res.send(String(length));
    });
  const bare = (app: express.Express, middlewares: UniversalMiddleware[]) => {
    for (const middleware of middlewares) app.use(createMiddleware(() => middleware)());
  };

  it("reaches express.raw() 1 byte over 1 MiB after arrayBuffer() in a bare createMiddleware()", async () => {
    const body = filler(MiB + 1);
    const seen: string[] = [];
    const reads: UniversalMiddleware = async (request) => {
      seen.push(sha(await request.arrayBuffer()));
    };
    const url = await start(hashesBody, [reads], undefined, bare);
    expect(await (await post(url, body)).text()).toBe(sha(body));
    expect(seen).toEqual([sha(body)]);
  });

  it("reaches express.raw() after the middleware streamed request.clone().body", async () => {
    const body = filler(2 * MiB);
    const streamsClone: UniversalMiddleware = async (request) => {
      for await (const _ of request.clone().body as ReadableStream<Uint8Array>);
    };
    const url = await start(hashesBody, [streamsClone]);
    expect(await (await post(url, body)).text()).toBe(sha(body));
  });

  it("reaches express.raw() whole after the middleware read 1.5 MiB of a clone and cancelled it", async () => {
    const body = filler(2 * MiB);
    let seen = 0;
    const readsPart: UniversalMiddleware = async (request) => {
      const reader = (request.clone().body as ReadableStream<Uint8Array>).getReader();
      while (seen < 1.5 * MiB) seen += (await reader.read()).value?.byteLength ?? Number.POSITIVE_INFINITY;
      // Not awaited: a tee() branch's cancel settles only once both branches are cancelled
      reader.cancel();
    };
    const url = await start(hashesBody, [readsPart]);
    expect(await (await post(url, body)).text()).toBe(sha(body));
    expect(seen).toBeLessThan(2 * MiB);
  });

  it("cuts short and warns when the middleware peeked at a clone, then streamed request.body", async () => {
    vi.resetModules();
    const fresh = await import("../src/index.js");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const peeksThenStreams: UniversalMiddleware = async (request) => {
        const reader = (request.clone().body as ReadableStream<Uint8Array>).getReader();
        await reader.read();
        reader.cancel();
        for await (const _ of request.body as ReadableStream<Uint8Array>);
      };
      const url = await start(countsBody, [peeksThenStreams], undefined, fresh.apply);
      expect(Number(await (await post(url, filler(2 * MiB))).text())).toBeLessThan(2 * MiB);
      expect(warn).toHaveBeenCalledTimes(1);
    } finally {
      warn.mockRestore();
    }
  });

  it("reaches a multipart parser after formData()", async () => {
    const boundary = "----um463";
    const head = `--${boundary}\r\ncontent-disposition: form-data; name="f"; filename="f.txt"\r\n\r\n`;
    const file = filler(2 * MiB);
    const type = `multipart/form-data; boundary=${boundary}`;
    const seen: string[] = [];
    const reads: UniversalMiddleware = async (request) => {
      seen.push(sha(await ((await request.formData()).get("f") as File).text()));
    };
    const url = await start(
      (app) =>
        app.post("/in", express.raw({ limit: "10mb", type: () => true }), async (req, res) => {
          const form = await new Response(req.body, { headers: { "content-type": type } }).formData();
          res.send(sha(await (form.get("f") as File).text()));
        }),
      [reads],
    );
    const res = await post(url, `${head}${file}\r\n--${boundary}--\r\n`, type);
    expect(await res.text()).toBe(sha(file));
    expect(seen).toEqual([sha(file)]);
  });

  it("reaches express.raw() after arrayBuffer() then text() in two middlewares", async () => {
    const body = filler(2 * MiB);
    const seen: string[] = [];
    const readsBytes: UniversalMiddleware = async (request) => {
      seen.push(sha(await request.arrayBuffer()));
    };
    const readsText: UniversalMiddleware = async (request) => {
      seen.push(sha(await request.text()));
    };
    const url = await start(hashesBody, [readsBytes, readsText]);
    expect(await (await post(url, body)).text()).toBe(sha(body));
    expect(seen).toEqual([sha(body), sha(body)]);
  });

  it.each(["resumes req", "listens to req's data"])("reaches express.raw() when the middleware %s", async (how) => {
    const body = filler(2 * MiB);
    let tapped = 0;
    const reads: UniversalMiddleware = async (request, _context, runtime) => {
      await request.arrayBuffer();
      if (runtime.adapter !== "express") return;
      if (how === "resumes req") runtime.req.resume();
      else
        runtime.req.on("data", (chunk: Buffer) => {
          tapped += chunk.byteLength;
        });
    };
    const url = await start(hashesBody, [reads]);
    expect(await (await post(url, body)).text()).toBe(sha(body));
    if (how === "listens to req's data") expect(tapped).toBe(2 * MiB);
  });

  it("reaches express.raw() after arrayBuffer() behind a universal handler that answered nothing", async () => {
    const body = filler(2 * MiB);
    // As a router that matched no route
    const answersNothing = (() => undefined) as unknown as UniversalHandler;
    const reads: UniversalMiddleware = async (request) => {
      await request.arrayBuffer();
    };
    const url = await start(hashesBody, [reads], undefined, (app, middlewares) => {
      app.use(createHandler(() => answersNothing)());
      bare(app, middlewares);
    });
    expect(await (await post(url, body)).text()).toBe(sha(body));
  });

  it("rejects arrayBuffer(), with no uncaught error, when the client aborts after 2 MiB", async () => {
    const uncaught: Error[] = [];
    const onUncaught = (err: Error) => uncaught.push(err);
    process.on("uncaughtException", onUncaught);
    try {
      const reading = Promise.withResolvers<express.Request>();
      const outcome = Promise.withResolvers<string>();
      const reads: UniversalMiddleware = async (request, _context, runtime) => {
        if (runtime.adapter !== "express") return;
        const read = request.arrayBuffer();
        reading.resolve(runtime.req as express.Request);
        await read.then(
          () => outcome.resolve("read"),
          () => outcome.resolve("rejected"),
        );
      };
      const url = await start((app) => app.post("/in", (_req, res) => res.end()), [reads]);
      const socket = connect(Number(new URL(url).port), "localhost");
      const head = `POST /in HTTP/1.1\r\nhost: x\r\ncontent-length: ${5 * MiB}\r\n\r\n`;
      socket.write(head + "a".repeat(100));
      const req = await reading.promise;
      socket.write("a".repeat(2 * MiB));
      // Leave once the server has received all that was sent
      await new Promise<void>((resolve) => {
        const received = () => {
          if (req.socket.bytesRead < head.length + 100 + 2 * MiB) return;
          req.off("readable", received);
          resolve();
        };
        req.on("readable", received);
        received();
      });
      socket.destroy();
      expect(await outcome.promise).toBe("rejected");
      expect(uncaught).toEqual([]);
    } finally {
      process.off("uncaughtException", onUncaught);
    }
  });

  it("reaches express.raw() through connectToWeb's synthetic request", async () => {
    const body = filler(2 * MiB);
    const reads: UniversalMiddleware = async (request) => {
      await request.arrayBuffer();
    };
    const app = express();
    apply(app, [reads]);
    hashesBody(app);
    const res = await connectToWeb(app)(new Request("http://localhost/in", { method: "POST", body }));
    expect(await res?.text()).toBe(sha(body));
  });
});

import { createServer } from "node:http";
import { Readable } from "node:stream";
import handler from "../dist-docker/server/server.js";

const host = process.env.HOST ?? "0.0.0.0";
const port = Number(process.env.PORT ?? 3001);

function firstHeader(value) {
  return Array.isArray(value) ? value[0] : value;
}

function toRequest(incoming) {
  const forwardedHost = firstHeader(incoming.headers["x-forwarded-host"]);
  const requestHost = forwardedHost ?? incoming.headers.host ?? "localhost";
  const forwardedProtocol = firstHeader(incoming.headers["x-forwarded-proto"]);
  const protocol =
    forwardedProtocol ?? (incoming.socket.encrypted ? "https" : "http");
  const headers = new Headers();

  for (const [name, value] of Object.entries(incoming.headers)) {
    if (value === undefined) continue;
    headers.set(name, Array.isArray(value) ? value.join(", ") : value);
  }

  const method = incoming.method ?? "GET";
  const init = {
    method,
    headers,
  };

  if (method !== "GET" && method !== "HEAD") {
    Object.assign(init, {
      body: Readable.toWeb(incoming),
      duplex: "half",
    });
  }

  return new Request(
    new URL(incoming.url ?? "/", `${protocol}://${requestHost}`),
    init,
  );
}

const server = createServer(async (incoming, outgoing) => {
  try {
    const response = await handler.fetch(toRequest(incoming));
    outgoing.statusCode = response.status;

    for (const [name, value] of response.headers) {
      if (name.toLowerCase() !== "set-cookie") {
        outgoing.setHeader(name, value);
      }
    }

    const cookies = response.headers.getSetCookie?.() ?? [];
    if (cookies.length > 0) {
      outgoing.setHeader("Set-Cookie", cookies);
    }

    if (incoming.method === "HEAD" || response.body === null) {
      outgoing.end();
      return;
    }

    Readable.fromWeb(response.body).pipe(outgoing);
  } catch (error) {
    console.error("SSR request failed:", error);
    if (outgoing.headersSent) {
      outgoing.destroy(error instanceof Error ? error : undefined);
      return;
    }

    outgoing.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    outgoing.end("Internal Server Error");
  }
});

server.listen(port, host, () => {
  console.log(`SSR server listening on http://${host}:${port}`);
});

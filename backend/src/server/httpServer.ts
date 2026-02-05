import { createServer } from "node:http";
import { routes } from "../api/routes";

const json = (statusCode: number, payload: unknown) => ({
  statusCode,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "access-control-allow-headers": "content-type,authorization"
  },
  body: JSON.stringify(payload)
});

const parseBody = async (req: import("node:http").IncomingMessage): Promise<Record<string, unknown>> => {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new Error("invalid json body");
  }
};

export const startHttpServer = (port = 8080): void => {
  const server = createServer(async (req, res) => {
    if (!req.url || !req.method) {
      const response = json(400, { error: "bad request" });
      res.writeHead(response.statusCode, response.headers);
      res.end(response.body);
      return;
    }

    if (req.method === "OPTIONS") {
      const response = json(204, {});
      res.writeHead(response.statusCode, response.headers);
      res.end();
      return;
    }

    const route = routes[req.url];
    if (!route) {
      const response = json(404, { error: "route not found" });
      res.writeHead(response.statusCode, response.headers);
      res.end(response.body);
      return;
    }

    if (req.method !== "POST") {
      const response = json(405, { error: "method not allowed, use POST" });
      res.writeHead(response.statusCode, response.headers);
      res.end(response.body);
      return;
    }

    try {
      const payload = await parseBody(req);
      const result = await route(payload);
      const response = json(200, { ok: true, result });
      res.writeHead(response.statusCode, response.headers);
      res.end(response.body);
    } catch (error) {
      const response = json(400, { ok: false, error: (error as Error).message });
      res.writeHead(response.statusCode, response.headers);
      res.end(response.body);
    }
  });

  server.listen(port, "0.0.0.0", () => {
    process.stdout.write(`HTTP server listening on :${port}\n`);
  });
};

if (process.env.START_SERVER === "1") {
  const port = Number(process.env.PORT ?? 8080);
  startHttpServer(port);
}

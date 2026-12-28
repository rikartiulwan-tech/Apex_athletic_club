import { defineConfig, loadEnv, type ViteDevServer } from "vite";
import react from "@vitejs/plugin-react";
import type { IncomingMessage, ServerResponse } from "node:http";

function apexApiMiddleware(env: Record<string, string>) {
  // Make .env keys available to local serverless handlers
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined && value !== undefined) {
      process.env[key] = value;
    }
  }

  return {
    name: "apex-local-api-middleware",
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
        const urlPath = (req.url || "").split("?")[0];
        if (urlPath !== "/api/chat" && urlPath !== "/api/book") {
          next();
          return;
        }

        try {
          const modulePath = urlPath === "/api/chat" ? "/api/chat.ts" : "/api/book.ts";
          const mod = await server.ssrLoadModule(modulePath);
          const handler = mod.default as (
            request: IncomingMessage & { body?: unknown },
            response: ServerResponse & {
              status?: (code: number) => ServerResponse;
              json?: (data: unknown) => void;
            }
          ) => Promise<void>;

          const extendedRes = res as ServerResponse & {
            status: (code: number) => ServerResponse;
            json: (data: unknown) => void;
          };
          extendedRes.status = (code: number) => {
            res.statusCode = code;
            return extendedRes;
          };
          extendedRes.json = (data: unknown) => {
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(data));
          };

          await handler(req, extendedRes);
        } catch (err) {
          console.error(`[Vite API ${urlPath} error]`, err);
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Local API middleware error" }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), apexApiMiddleware(env)],
    server: {
      port: 5173,
      host: true,
    },
    preview: {
      port: 4173,
      host: true,
    },
  };
});

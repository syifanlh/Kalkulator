import { handleRequest } from "../server.js";

Bun.serve({ fetch: handleRequest });

import cors from "cors";
import { createHTTPServer } from "@trpc/server/adapters/standalone";
import { appRouter } from "./router.js";

const server = createHTTPServer({
    router: appRouter,
    middleware: cors({
        origin: ["http://localhost:5173", "http://localhost:5174"],
    }),
});

server.listen(4000);

console.log("API listening on http://localhost:4000");
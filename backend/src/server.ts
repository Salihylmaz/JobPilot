import { app } from "./app.js";
import { env } from "./config/env.js";

const port = env.PORT;

//console.log(process.env.NODE_ENV, process.env.PORT)

const server = app.listen(port, () => {
  console.log(`JobPilot backend listening on port ${port}`);
});

// Açık bağlantıları yarım bırakmadan süreci sonlandırmak için.
function shutdown(signal: string): void {
  console.log(`${signal} received, shutting down gracefully...`);
  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

if (!existsSync("out/index.html")) {
  console.error("Production build missing. Run pnpm build before browser or Lighthouse checks.");
  process.exit(1);
}
// Serve the real export and Worker. Empty contact secrets keep a local `.dev.vars`
// from letting a test send mail: the Worker answers with its generic error.
const server = spawn(
  process.execPath,
  [
    "node_modules/wrangler/bin/wrangler.js",
    "dev",
    "--ip",
    "127.0.0.1",
    "--port",
    process.argv[2] ?? "3100",
    "--var",
    "RESEND_API_KEY:",
    "--var",
    "TURNSTILE_SECRET_KEY:",
    "--var",
    "CONTACT_TO_EMAIL:",
    "--var",
    "CONTACT_FROM_EMAIL:",
  ],
  { stdio: "inherit", env: { ...process.env, WRANGLER_SEND_METRICS: "false" } },
);
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.kill(signal));
server.on("error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
server.on("exit", (code, signal) => {
  process.exitCode = signal ? 0 : (code ?? 1);
});

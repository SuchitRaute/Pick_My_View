import { spawn } from "node:child_process";
const production = process.argv.includes("--production");
const children = [];
let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill();
  process.exitCode = code;
}
for (const args of [
  production
    ? ["apps/api/dist/apps/api/src/main.js"]
    : [
        "node_modules/tsx/dist/cli.mjs",
        "--tsconfig",
        "apps/api/tsconfig.json",
        "apps/api/src/main.ts",
      ],
  [
    "node_modules/next/dist/bin/next",
    production ? "start" : "dev",
    "apps/web",
    "-H",
    "127.0.0.1",
    "-p",
    "3100",
    ...(production ? [] : ["--webpack"]),
  ],
]) {
  const child = spawn(process.execPath, args, {
    stdio: "inherit",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  });
  children.push(child);
  child.on("error", () => stop(1));
  child.on("exit", (code) => stop(code ?? 1));
}
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));

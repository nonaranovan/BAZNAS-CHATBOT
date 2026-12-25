/**
 * Menjalankan backend FastAPI (:8000) dan frontend Next.js (:3000) bersamaan.
 * Dipakai oleh `npm run dev` / `npm.cmd run dev`.
 *
 * - Memakai venv backend bila ada, jika tidak fallback ke python di PATH.
 * - Mematikan kedua proses (beserta child process reload) saat salah satu gagal
 *   atau saat Ctrl+C ditekan.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const backendDir = path.join(root, "backend");
const isWin = process.platform === "win32";

const venvPython = path.join(
  backendDir,
  ".venv",
  isWin ? "Scripts" : "bin",
  isWin ? "python.exe" : "python",
);
const python = existsSync(venvPython) ? venvPython : isWin ? "python" : "python3";

const children = [];
let shuttingDown = false;

function start(name, command, args, cwd, env = {}) {
  const child = spawn(command, args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });
  children.push(child);

  const prefix = `[${name}] `;
  for (const stream of [child.stdout, child.stderr]) {
    let buffer = "";
    stream.setEncoding("utf8");
    stream.on("data", (chunk) => {
      buffer += chunk;
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        process.stdout.write(prefix + line + "\n");
      }
    });
    stream.on("end", () => {
      if (buffer) process.stdout.write(prefix + buffer + "\n");
    });
  }

  child.on("error", (err) => {
    process.stderr.write(prefix + `gagal menjalankan: ${err.message}\n`);
    shutdown(1);
  });
  child.on("exit", (code, signal) => {
    if (!shuttingDown) {
      process.stderr.write(prefix + `berhenti (code=${code}, signal=${signal})\n`);
      shutdown(code ?? 1);
    }
  });
  return child;
}

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log("\nMenghentikan backend dan frontend...");
  for (const child of children) {
    if (child.exitCode === null && child.signalCode === null && child.pid) {
      if (isWin) {
        // /T mematikan child tree dari uvicorn --reload agar tidak ada proses yatim
        spawn("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
          stdio: "ignore",
          windowsHide: true,
        });
      } else {
        child.kill("SIGTERM");
      }
    }
  }
  setTimeout(() => process.exit(code), 500);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

console.log("BAZNAS AI Assistant: menjalankan backend (:8000) + frontend (:3000)...");
start(
  "api",
  python,
  ["-m", "uvicorn", "app.main:app", "--reload", "--host", "127.0.0.1", "--port", "8000"],
  backendDir,
  { PYTHONPATH: backendDir },
);
start(
  "web",
  process.execPath,
  [path.join(root, "node_modules", "next", "dist", "bin", "next"), "dev"],
  root,
);

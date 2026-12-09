const { mkdirSync, openSync, closeSync, existsSync } = require("node:fs");
const { dirname, resolve } = require("node:path");
const { spawnSync } = require("node:child_process");

const root = resolve(__dirname, "..");
const envFile = resolve(root, ".env");
if (existsSync(envFile)) process.loadEnvFile(envFile);
const url = process.env.DATABASE_URL ||= "file:../data/growsuite.sqlite";
if (!url.startsWith("file:")) throw new Error("DATABASE_URL must point to a SQLite database.");
const filename = decodeURIComponent(url.slice(5).split("?")[0]);
if (!filename) throw new Error("Specify a SQLite file in DATABASE_URL.");
const database = resolve(root, "prisma", filename);
mkdirSync(dirname(database), { recursive: true });
closeSync(openSync(database, "a"));
const result = spawnSync(process.execPath, [require.resolve("prisma/build/index.js"), "migrate", "deploy"], { cwd: root, stdio: "inherit" });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;

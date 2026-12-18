// Runs every inspection. Independent ones run side by side; the browser test waits for the build.
import { spawn } from "node:child_process";

function run(name) {
  return new Promise((resolve) => {
    const started = Date.now();
    const child = spawn("npm", ["run", "--silent", name]);
    let output = "";
    const finish = (ok) => {
      const seconds = ((Date.now() - started) / 1000).toFixed(1);
      console.log(`${ok ? "PASS" : "FAIL"}  ${name} (${seconds}s)`);
      if (!ok) console.log(output);
      resolve(ok);
    };
    child.stdout.on("data", (data) => {
      output += data;
    });
    child.stderr.on("data", (data) => {
      output += data;
    });
    child.on("error", (error) => {
      output += error.message;
    });
    child.on("close", (code) => finish(code === 0));
  });
}

async function buildThenBrowser() {
  if (await run("build")) return run("test:browser");
  console.log("SKIP  test:browser (the build failed)");
  return false;
}

const results = await Promise.all([
  run("lint"),
  run("types"),
  run("test:unit"),
  buildThenBrowser(),
]);
const passed = results.every(Boolean);
console.log(passed ? "\nAll checks passed." : "\nSome checks failed. See the details above.");
process.exitCode = passed ? 0 : 1;

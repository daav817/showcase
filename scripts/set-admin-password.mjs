#!/usr/bin/env node
// Sets the /admin sign-in for the showcase site.
//
//   node scripts/set-admin-password.mjs
//
// Asks for a username and password (the password is hidden as you type), hashes the password
// with scrypt, adds a random session secret, and seals all three with kubeseal into
// k8s/sealed-secret-admin.yaml. Only the encrypted file is written: the password and hash never
// touch the disk in plain text, and the sealed file is safe to commit to the public repo.
// Needs kubeseal and kubectl access to the cluster. Run it again any time to change the password
// (signing everyone out, because the session secret changes too).
import { randomBytes, scryptSync } from "node:crypto";
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createInterface } from "node:readline";

const OUT = new URL("../k8s/sealed-secret-admin.yaml", import.meta.url);

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      rl._writeToOutput = (s) => {
        if (s.includes(question)) rl.output.write(s);
        else if (s === "\r\n" || s === "\n") rl.output.write(s);
        else rl.output.write("*".repeat(s.length));
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer);
    });
  });
}

if (!process.stdin.isTTY) {
  console.error("Run this in an interactive terminal, so the password can be typed hidden.");
  process.exit(1);
}

const username = (await ask("Admin username: ")).trim();
if (!/^[A-Za-z0-9._@-]{3,64}$/.test(username)) {
  console.error("Use 3-64 letters, numbers or . _ @ -");
  process.exit(1);
}
const password = await ask("Password (12+ characters): ", { hidden: true });
if (password.length < 12) {
  console.error("The password must be at least 12 characters.");
  process.exit(1);
}
if ((await ask("Repeat password: ", { hidden: true })) !== password) {
  console.error("The passwords don't match.");
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const secret = {
  apiVersion: "v1",
  kind: "Secret",
  metadata: { name: "showcase-admin", namespace: "showcase" },
  type: "Opaque",
  stringData: {
    ADMIN_USERNAME: username,
    ADMIN_PASSWORD_HASH: `${salt}:${scryptSync(password, salt, 64).toString("hex")}`,
    ADMIN_SESSION_SECRET: randomBytes(32).toString("hex"),
  },
};

const sealed = spawnSync("kubeseal", ["--format", "yaml"], { input: JSON.stringify(secret), encoding: "utf8" });
if (sealed.status !== 0) {
  console.error("kubeseal failed:\n" + (sealed.stderr || sealed.error?.message || "unknown error"));
  process.exit(1);
}
writeFileSync(OUT, sealed.stdout);
console.log(`Wrote ${OUT.pathname.replace(/^\/([A-Za-z]:)/, "$1")} (encrypted; safe to commit).`);
console.log("Next: add sealed-secret-admin.yaml to k8s/kustomization.yaml if it isn't listed, then commit and push.");

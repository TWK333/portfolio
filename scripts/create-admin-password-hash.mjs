import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

async function readHiddenPassword(promptText) {
  if (!stdin.isTTY) {
    const readline = createInterface({ input: stdin, output: stdout });
    try {
      return await readline.question(promptText);
    } finally {
      readline.close();
    }
  }

  stdout.write(promptText);
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding("utf8");

  return new Promise((resolve, reject) => {
    let value = "";

    const cleanup = () => {
      stdin.off("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
    };

    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === "\u0003") {
          cleanup();
          stdout.write("\n");
          reject(new Error("Cancelled."));
          return;
        }
        if (ch === "\r" || ch === "\n") {
          cleanup();
          stdout.write("\n");
          resolve(value);
          return;
        }
        if (ch === "\u007f" || ch === "\b") {
          value = value.slice(0, -1);
          continue;
        }
        value += ch;
      }
    };

    stdin.on("data", onData);
  });
}

const password = await readHiddenPassword("Admin password: ");

if (password.length < 12) {
  throw new Error("Use an admin password with at least 12 characters.");
}

const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64, { N: 16_384, r: 8, p: 1 });
stdout.write(
  `\nADMIN_PASSWORD_HASH=scrypt:16384:8:1:${salt.toString("base64url")}:${hash.toString("base64url")}\n`,
);

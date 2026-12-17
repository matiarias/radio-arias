import { copyFileSync } from "node:fs";
import husky from "husky";

// Husky installs a shared dispatcher but omits Git's reference-transaction hook.
const message = husky();
if (message) console.log(message);
else copyFileSync(".husky/_/pre-commit", ".husky/_/reference-transaction");

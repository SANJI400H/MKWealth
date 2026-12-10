// Lets `node --test` load the app's TypeScript: maps the "@/..." alias to the repo
// root and adds the ".ts" extension Node needs for extensionless relative imports.
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

registerHooks({
  resolve(specifier, context, nextResolve) {
    let target = specifier;
    if (specifier.startsWith("@/")) target = pathToFileURL(root + specifier.slice(2)).href;
    else if (
      specifier.startsWith(".") &&
      context.parentURL?.startsWith("file:") &&
      !context.parentURL.includes("/node_modules/")
    ) {
      target = new URL(specifier, context.parentURL).href;
    } else {
      return nextResolve(specifier, context);
    }

    if (!/\.(m?[jt]s|json)$/.test(target)) {
      for (const ext of [".ts", ".tsx", "/index.ts"]) {
        if (existsSync(fileURLToPath(target + ext))) {
          target += ext;
          break;
        }
      }
    }
    return nextResolve(target, context);
  },
});

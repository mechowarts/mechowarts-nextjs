// Lets plain Node read the TypeScript of the project, with its short paths.
import { existsSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

export const root = new URL("../../", import.meta.url);
const isFile = (url) => {
  const file = fileURLToPath(url);
  return existsSync(file) && statSync(file).isFile();
};

registerHooks({
  resolve(name, context, next) {
    if (name === "server-only")
      return { url: "data:text/javascript,", shortCircuit: true };
    const own = name.startsWith("@/");
    if (!own && !/^(\.|file:)/.test(name)) return next(name, context);
    const url = own
      ? new URL(name.slice(2), root)
      : new URL(name, context.parentURL);
    for (const end of ["", ".ts", "/index.ts"]) {
      const file = url.href + end;
      if (isFile(file)) return { url: file, shortCircuit: true };
    }
    return next(name, context);
  },
  load(url, context, next) {
    if (url.startsWith(root.href) && url.endsWith(".ts"))
      return next(url, { ...context, format: "module-typescript" });
    if (url.startsWith(root.href) && url.endsWith(".json"))
      return next(url, {
        ...context,
        importAttributes: { type: "json" },
      });
    return next(url, context);
  },
});

export const load = (path) => import(new URL(path, root).href);

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { expect, it } from "vitest";

const isBrowser = (code: string) =>
  /^(\s|\/\*[^]*?\*\/|\/\/.*\n)*["']use client["']/.test(code);
const isAction = (code: string) => /^\s*["']use server["']/.test(code);
const isRoute = (path: string) =>
  /[\\/](page|layout|route|loading|not-found|template|default)\.tsx?$/.test(
    path,
  );

/** Every `import { a, B } from "./file"` that lands in one of `files`. */
function importsOf(path: string, files: Map<string, string>) {
  return [
    ...files
      .get(path)!
      .matchAll(/import\s+(?!type\s)([^;]*?)\s+from\s+["']([^"']+)["']/g),
  ].flatMap(([, names, from]) => {
    if (!/^[@.]/.test(from)) return [];
    const base = from.startsWith("@/")
      ? from.slice(2)
      : join(dirname(path), from);
    const file = [".ts", ".tsx", "/index.ts", "/index.tsx"]
      .map((end) => normalize(base + end))
      .find((name) => files.has(name));
    if (!file) return [];
    const named = names.match(/\{([^}]*)\}/)?.[1].split(",") ?? [];
    return [{ file, named: named.map((name) => name.trim()).filter(Boolean) }];
  });
}

/**
 * The server can show a component of a "use client" file, but calling anything
 * else from there throws, and only when that line runs. So it is easy to miss.
 */
it("never lets the server call code of the browser", () => {
  const files = new Map(
    ["app", "components", "config", "constants", "lib"]
      .flatMap((folder) =>
        readdirSync(folder, { recursive: true, encoding: "utf8" }).map((path) =>
          join(folder, path),
        ),
      )
      .filter((path) => /\.tsx?$/.test(path) && !/\.test\.|figma/.test(path))
      .map((path) => [path, readFileSync(path, "utf8")]),
  );
  const seen = new Set<string>();
  const wrong: string[] = [];
  const next = [...files.keys()].filter(
    (path) => isRoute(path) || isAction(files.get(path)!),
  );
  for (let path = next.pop(); path; path = next.pop()) {
    if (seen.has(path) || isBrowser(files.get(path)!)) continue;
    seen.add(path);
    for (const { file, named } of importsOf(path, files)) {
      next.push(file);
      if (!isBrowser(files.get(file)!)) continue;
      for (const name of named)
        if (!/^(type\s|[A-Z][a-z])/.test(name))
          wrong.push(`${path} uses ${name} of ${file}`);
    }
  }
  expect(seen.size).toBeGreaterThan(100);
  expect(wrong).toEqual([]);
});

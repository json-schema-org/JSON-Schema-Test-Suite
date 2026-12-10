import { visit } from "npm:jsonc-parser@3.3.1";

export function checkDuplicateKeys(json: string, path: string): void {
  const objectKeys: Set<string>[] = [];

  visit(json, {
    onObjectBegin() {
      objectKeys.push(new Set<string>());
    },
    onObjectProperty(key, _offset, _length, line, column) {
      const keys = objectKeys[objectKeys.length - 1]!;
      if (keys.has(key)) {
        throw new Error(
          `${path}:${line + 1}:${column + 1}: duplicate JSON key ${
            JSON.stringify(key)
          }`,
        );
      }
      keys.add(key);
    },
    onObjectEnd() {
      objectKeys.pop();
    },
  });
}

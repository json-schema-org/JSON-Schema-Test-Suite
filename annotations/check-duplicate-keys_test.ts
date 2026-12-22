import { doesNotThrow, throws } from "node:assert/strict";
import { checkDuplicateKeys } from "./check-duplicate-keys.ts";

Deno.test("rejects duplicate keys in the same object", () => {
  throws(
    () => checkDuplicateKeys('{"name": 1, "name": 2}', "fixture.json"),
    /fixture\.json:1:\d+: duplicate JSON key "name"/,
  );
});

Deno.test("rejects an escaped duplicate key in a nested object", () => {
  const json = String.raw`{"data": [{"name": 1, "n\u0061me": 2}]}`;
  throws(
    () => checkDuplicateKeys(json, "fixture.json"),
    /duplicate JSON key "name"/,
  );
});

Deno.test("allows the same key in separate objects", () => {
  const json = '{"name": 1, "data": [{"name": 2}, {"name": 3}]}';
  doesNotThrow(() => checkDuplicateKeys(json, "fixture.json"));
});

Deno.test("rejects duplicate keys after exiting a nested object", () => {
  const json = '{"name": 1, "child": {}, "name": 2}';
  throws(
    () => checkDuplicateKeys(json, "fixture.json"),
    /duplicate JSON key "name"/,
  );
});

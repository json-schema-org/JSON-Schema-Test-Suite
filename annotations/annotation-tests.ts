#!/usr/bin/env deno
import { validate } from "npm:@hyperjump/json-schema/draft-07";
import { BASIC } from "npm:@hyperjump/json-schema/experimental";
import { checkDuplicateKeys } from "./check-duplicate-keys.ts";

const validateTestSuite = await validate("./annotations/test-suite.schema.json");

console.log("Validating annotation tests ...");

let isValid = true;
for await (const entry of Deno.readDir("./annotations/tests")) {
  if (entry.isFile) {
    const path = `./annotations/tests/${entry.name}`;
    const json = await Deno.readTextFile(path);

    let suite;
    try {
      suite = JSON.parse(json);
      checkDuplicateKeys(json, path);
    } catch (error) {
      isValid = false;
      console.error(entry.name, error);
      continue;
    }
    const output = validateTestSuite(suite, BASIC);

    if (output.valid) {
      console.log(`\x1b[32m✔\x1b[0m ${entry.name}`);
    } else {
      isValid = false;
      console.log(`\x1b[31m✖\x1b[0m ${entry.name}`);
      console.log(output);
    }
  }
}

console.log("Done.");

if (!isValid) {
  Deno.exit(1);
}

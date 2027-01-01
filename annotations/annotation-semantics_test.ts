import { validateAnnotationSemantics } from "./annotation-semantics.ts";

function assertEquals(actual: unknown, expected: unknown) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

Deno.test("accepts valid annotation locations and schema locations", () => {
  assertEquals(validateAnnotationSemantics({
    suite: [{
      compatibility: "6,<=2019",
      tests: [{
        assertions: [{
          location: "/foo~1bar",
          keyword: "title",
          expected: { "#/properties/foo": "Example" },
        }],
      }],
    }],
  }), []);
});

Deno.test("uses URI-reference grammar for schema locations", () => {
  assertEquals(validateAnnotationSemantics({
    suite: [{
      tests: [{
        assertions: [{
          location: "/foo",
          keyword: "title",
          expected: {
            "": "Empty references are valid",
            "//example.com:abc/p": "Invalid port",
          },
        }],
      }],
    }],
  }).length, 1);
});

Deno.test("rejects malformed annotation metadata", () => {
  assertEquals(validateAnnotationSemantics({
    suite: [{
      compatibility: "2020,6",
      tests: [{
        assertions: [{
          location: "not-a-pointer",
          keyword: "",
          expected: { "not a URI": "Example" },
        }, {
          location: "",
          keyword: "title",
          expected: {},
        }],
      }],
    }],
  }).length, 4);
});

const DIALECTS = new Set(["3", "4", "6", "7", "2019", "2020", "9999"]);

function isJsonPointer(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value === "") return true;
  if (!value.startsWith("/")) return false;

  return value.split("/").slice(1).every((token) => {
    for (let i = 0; i < token.length; i++) {
      if (token[i] !== "~") continue;
      if (token[i + 1] !== "0" && token[i + 1] !== "1") return false;
      i++;
    }
    return true;
  });
}

function isUriReference(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0) return false;
  if (/[\u0000-\u0020<>"{}|\\^`]/u.test(value)) return false;
  return !/%(?![0-9a-f]{2})/iu.test(value);
}

function isCompatibility(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const constraints = value.split(",");
  if (constraints.length === 0) return false;

  let previous = -1;
  for (const constraint of constraints) {
    const match = /^(?:<=|=)?(3|4|6|7|2019|2020|9999)$/.exec(constraint);
    if (!match || !DIALECTS.has(match[1])) return false;
    const version = Number(match[1]);
    if (version <= previous) return false;
    previous = version;
  }
  return true;
}

type AnnotationAssertion = {
  location?: unknown;
  keyword?: unknown;
  expected?: unknown;
};

type AnnotationTest = {
  assertions?: unknown;
};

type AnnotationCase = {
  compatibility?: unknown;
  tests?: unknown;
};

type AnnotationSuite = {
  suite?: unknown;
};

/** Validate invariants which are intentionally not expressible as schema-only checks. */
export function validateAnnotationSemantics(
  suite: unknown,
  filename = "annotation suite",
): string[] {
  const errors: string[] = [];
  const cases = (suite as AnnotationSuite)?.suite;
  if (!Array.isArray(cases)) return errors;

  cases.forEach((testCase: AnnotationCase, caseIndex) => {
    if (testCase.compatibility !== undefined && !isCompatibility(testCase.compatibility)) {
      errors.push(`${filename}: suite[${caseIndex}].compatibility is invalid`);
    }

    const tests = testCase.tests;
    if (!Array.isArray(tests)) return;

    tests.forEach((test: AnnotationTest, testIndex) => {
      if (!Array.isArray(test.assertions)) return;
      const seen = new Set<string>();

      test.assertions.forEach((assertion: AnnotationAssertion, assertionIndex) => {
        const path = `${filename}: suite[${caseIndex}].tests[${testIndex}].assertions[${assertionIndex}]`;

        if (!isJsonPointer(assertion.location)) {
          errors.push(`${path}.location must be a JSON Pointer`);
        }
        if (typeof assertion.keyword !== "string" || assertion.keyword.length === 0) {
          errors.push(`${path}.keyword must be a non-empty string`);
        }
        if (!assertion.expected || typeof assertion.expected !== "object" || Array.isArray(assertion.expected)) {
          return;
        }

        const key = `${String(assertion.location)}\u0000${String(assertion.keyword)}`;
        if (seen.has(key)) errors.push(`${path} duplicates an earlier assertion`);
        seen.add(key);

        for (const schemaLocation of Object.keys(assertion.expected)) {
          if (!isUriReference(schemaLocation)) {
            errors.push(`${path}.expected key ${JSON.stringify(schemaLocation)} must be a URI reference`);
          }
        }
      });
    });
  });

  return errors;
}

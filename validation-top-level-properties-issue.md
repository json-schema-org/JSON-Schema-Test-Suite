# Validation suite schema accepts undocumented top-level properties

## Issue title

Validation suite schema accepts undocumented top-level properties

## Summary

`validation/validation-test-schema.json` does not restrict the properties of
the root validation-suite object. Because the root schema omits
`additionalProperties: false`, a typo or undocumented metadata field is
accepted during validation and can be silently ignored by consumers.

## Current behavior

The documented root fields are `$schema`, `comment`, `description`, and
`tests`. However, the following otherwise valid test file is also accepted
when the extra `unexpectedMetadata` property is present:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "description": "const validation",
  "tests": [
    {
      "description": "a number is equal to itself",
      "schema": { "const": 1 },
      "tests": [
        { "description": "one", "data": 1, "valid": true }
      ]
    }
  ],
  "unexpectedMetadata": true
}
```

The extra property is not part of the validation test-file format. Nested
test-case objects already reject unknown properties, but the root object does
not provide the same protection.

## Expected behavior

Validation should reject an unknown root property with an
`additionalProperties` error. The existing `$schema` and optional `comment`
fields must remain valid, as they are used by current suite files.

## Impact

This can hide misspelled field names and create metadata that different test
runners handle inconsistently. A repository checker may report the file as
valid even though the additional field has no defined meaning.

## Proposed solution

Add `additionalProperties: false` to the root object in
`validation/validation-test-schema.json`, while explicitly defining the
existing `$schema` and `comment` fields alongside `description` and `tests`.

## Acceptance criteria

- All current validation suites continue to pass the repository checker.
- A valid suite with an unknown root property is rejected.
- `$schema`, `comment`, `description`, and `tests` remain accepted.
- Nested test-case validation is unchanged.
- The regression behavior is documented and tested.

## Verification

Run the repository checker:

```text
python validation/check_validation_suite.py
```

Then add `unexpectedMetadata` to a valid suite and validate it with the
Draft 7 validator. The expected result is:

```text
Additional properties are not allowed ('unexpectedMetadata' was unexpected)
```

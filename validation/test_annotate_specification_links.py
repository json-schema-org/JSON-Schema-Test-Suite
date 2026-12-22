import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


class SpecificationAnnotationTests(unittest.TestCase):
    def test_continues_after_malformed_reference(self):
        source = Path(__file__).resolve().parent

        with tempfile.TemporaryDirectory() as directory:
            validation_dir = Path(directory) / "validation"
            tests_dir = validation_dir / "tests"
            tests_dir.mkdir(parents=True)

            for filename in (
                "annotate-specification-links",
                "check_validation_suite.py",
                "specification_urls.json",
                "validation-test-schema.json",
            ):
                shutil.copy(source / filename, validation_dir / filename)

            fixture = {
                "description": "Specification reference regression",
                "tests": [
                    {
                        "description": "Malformed specification reference",
                        "compatibility": "=2020",
                        "schema": {},
                        "specification": [
                            {"core": "10.3.2.3"},
                            {
                                "core": "10.3.2.3",
                                "validation": "6.1.1",
                            },
                            {"validation": "6.1.1"},
                        ],
                        "tests": [
                            {
                                "description": "null is valid",
                                "data": None,
                                "valid": True,
                            }
                        ],
                    }
                ],
            }

            fixture_path = tests_dir / "fixture.json"
            fixture_path.write_text(
                json.dumps(fixture, indent=4),
                encoding="utf-8",
            )

            result = subprocess.run(
                [
                    sys.executable,
                    str(validation_dir / "annotate-specification-links"),
                ],
                capture_output=True,
                text=True,
                timeout=30,
            )

            self.assertEqual(result.returncode, 0, result.stderr)

            first_link = (
                "https://json-schema.org/draft/2020-12/"
                "draft-bhutton-json-schema-01#section-10.3.2.3"
            )

            last_link = (
                "https://json-schema.org/draft/2020-12/"
                "draft-bhutton-json-schema-validation-01#section-6.1.1"
            )

            error = "Invalid specification reference"

            self.assertIn(first_link, result.stdout)
            self.assertIn(error, result.stdout)
            self.assertIn(last_link, result.stdout)

            self.assertLess(
                result.stdout.index(first_link),
                result.stdout.index(error),
            )

            self.assertLess(
                result.stdout.index(error),
                result.stdout.index(last_link),
            )


if __name__ == "__main__":
    unittest.main()
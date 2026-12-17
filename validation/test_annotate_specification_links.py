import io
import runpy
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch


class AnnotationTests(unittest.TestCase):
    def test_multiline_json_error_column(self):
        script = Path(__file__).with_name("annotate-specification-links")
        main = runpy.run_path(str(script))["main"]
        with tempfile.TemporaryDirectory() as directory:
            validation = Path(directory) / "validation"
            tests = validation / "tests"
            tests.mkdir(parents=True)
            (tests / "broken.json").write_text('[\n  ?\n]', encoding="utf-8")
            output = io.StringIO()
            with patch.dict(main.__globals__, VALIDATION_DIR=validation, TESTS=tests):
                with redirect_stdout(output):
                    main()
        self.assertIn("file=validation/tests/broken.json,line=2,col=3,", output.getvalue())


if __name__ == "__main__":
    unittest.main()

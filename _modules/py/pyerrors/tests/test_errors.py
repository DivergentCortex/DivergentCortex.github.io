"""Public taxonomy and non-disclosure regressions, with no logger setup."""
from __future__ import annotations

import json
import unittest
from collections.abc import MutableMapping
from dataclasses import FrozenInstanceError
from typing import cast

from pypaths import add_module_path

add_module_path()

from pyerrors import (
    ERROR_DEFINITIONS,
    AuthenticationError,
    ConflictError,
    CortexError,
    DependencyUnavailableError,
    ErrorCode,
    ErrorDefinition,
    InvalidParameterError,
    NotFoundError,
    OperationTimeoutError,
    PermissionDeniedError,
    ResourceExhaustedError,
    classify_error,
    public_error,
    to_report,
)


class HostileError(Exception):
    def __str__(self) -> str:
        raise AssertionError("Exception values must not be formatted.")

    def __repr__(self) -> str:
        raise AssertionError("Exception values must not be inspected.")


class ErrorTests(unittest.TestCase):
    def test_explicit_error_matrix_and_registry(self) -> None:
        cases = (
            (CortexError(), ErrorCode.INTERNAL_ERROR),
            (InvalidParameterError(), ErrorCode.INVALID_PARAMETER),
            (AuthenticationError(), ErrorCode.UNAUTHENTICATED),
            (PermissionDeniedError(), ErrorCode.FORBIDDEN),
            (NotFoundError(), ErrorCode.NOT_FOUND),
            (ConflictError(), ErrorCode.CONFLICT),
            (DependencyUnavailableError(), ErrorCode.DEPENDENCY_UNAVAILABLE),
            (OperationTimeoutError(), ErrorCode.TIMEOUT),
            (ResourceExhaustedError(), ErrorCode.RESOURCE_EXHAUSTED),
            (CortexError(ErrorCode.METHOD_NOT_ALLOWED), ErrorCode.METHOD_NOT_ALLOWED),
        )
        self.assertEqual(set(ERROR_DEFINITIONS), set(ErrorCode))
        for error, code in cases:
            with self.subTest(code=code):
                definition = classify_error(error)
                self.assertEqual(definition.code, code)
                self.assertEqual(public_error(error), {"error": {
                    "code": code.value, "message": definition.message}})
        registry = cast(MutableMapping[ErrorCode, ErrorDefinition], ERROR_DEFINITIONS)
        with self.assertRaises(TypeError):
            registry[ErrorCode.INTERNAL_ERROR] = ERROR_DEFINITIONS[ErrorCode.INTERNAL_ERROR]
        with self.assertRaises(FrozenInstanceError):
            classify_error(CortexError()).__setattr__("message", "changed")

    def test_standard_library_classification(self) -> None:
        for error, code in (
            (TimeoutError(), ErrorCode.TIMEOUT),
            (PermissionError(), ErrorCode.FORBIDDEN),
            (FileNotFoundError(), ErrorCode.NOT_FOUND),
            (ConnectionError(), ErrorCode.DEPENDENCY_UNAVAILABLE),
            (ValueError(), ErrorCode.INTERNAL_ERROR),
            (TypeError(), ErrorCode.INTERNAL_ERROR),
            (KeyError(), ErrorCode.INTERNAL_ERROR),
        ):
            self.assertEqual(classify_error(error).code, code)

    def test_runtime_detail_is_never_public(self) -> None:
        secret = "private-canary-value"
        try:
            try:
                raise ValueError(secret)
            except ValueError as cause:
                error = HostileError(secret)
                error.add_note(secret)
                error.detail = secret
                raise error from cause
        except HostileError as error:
            payload = json.dumps(public_error(error))
            self.assertNotIn(secret, payload)
            self.assertEqual(set(public_error(error)), {"error"})
            self.assertEqual(set(public_error(error)["error"]), {"code", "message"})
            report = to_report(error)
            self.assertEqual(report.exception_type, "HostileError")
            self.assertTrue(report.frames)
            self.assertEqual(report.frames[-1].function, "test_runtime_detail_is_never_public")
            self.assertNotIn(secret, repr(report))

    def test_mutated_exception_attributes_do_not_become_public(self) -> None:
        error = InvalidParameterError()
        error.args = ("private-canary-value",)
        error.message = "private-canary-value"
        error.code = "private-canary-value"
        self.assertEqual(classify_error(error).code, ErrorCode.INVALID_PARAMETER)
        error._code = "private-canary-value"
        self.assertEqual(classify_error(error).code, ErrorCode.INTERNAL_ERROR)
        self.assertNotIn("private-canary-value", json.dumps(public_error(error)))

    def test_control_flow_is_not_classified(self) -> None:
        for error in (KeyboardInterrupt(), SystemExit(), GeneratorExit()):
            with self.assertRaises(TypeError):
                classify_error(cast(Exception, error))

    def test_unraised_exception_has_no_frames(self) -> None:
        self.assertEqual(to_report(ValueError()).frames, ())


if __name__ == "__main__":
    unittest.main()

"""Client-safe serialization and diagnostic frames without exception values."""
from __future__ import annotations

from dataclasses import dataclass
from typing import TypedDict

from .classification import classify_error
from .codes import ErrorDefinition


class PublicError(TypedDict):
    code: str
    message: str


class PublicErrorEnvelope(TypedDict):
    error: PublicError


@dataclass(frozen=True)
class ErrorFrame:
    filename: str
    function: str
    line: int


@dataclass(frozen=True)
class ErrorReport:
    definition: ErrorDefinition
    exception_type: str
    frames: tuple[ErrorFrame, ...]


def public_error(error: Exception) -> PublicErrorEnvelope:
    """Discard all runtime detail rather than guessing which text is secret."""
    definition = classify_error(error)
    return {"error": {"code": definition.code.value, "message": definition.message}}


def to_report(error: Exception) -> ErrorReport:
    """Snapshot the outer traceback without reading source text or frame locals."""
    definition = classify_error(error)
    frames: list[ErrorFrame] = []
    traceback = error.__traceback__
    while traceback is not None:
        code = traceback.tb_frame.f_code
        frames.append(ErrorFrame(code.co_filename, code.co_name, traceback.tb_lineno))
        traceback = traceback.tb_next
    return ErrorReport(definition, type(error).__name__, tuple(frames))

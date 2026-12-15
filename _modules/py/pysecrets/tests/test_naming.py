from __future__ import annotations

from pypaths import add_module_path

add_module_path()
from pysecrets.errors import InvalidCredentialName
from pysecrets.naming import validate_name


def test_valid_service_purpose_name_passes() -> None:
    assert validate_name("github/pat") == "github/pat"


def test_valid_multi_token_segments_pass() -> None:
    assert validate_name("aws-east-1/deploy-key") == "aws-east-1/deploy-key"


def test_missing_slash_rejected() -> None:
    try:
        validate_name("githubpat")
        raised = False
    except InvalidCredentialName:
        raised = True
    assert raised


def test_uppercase_rejected() -> None:
    try:
        validate_name("GitHub/PAT")
        raised = False
    except InvalidCredentialName:
        raised = True
    assert raised


def test_r4_identity_encoding_example_rejected() -> None:
    """The proposal's own bad example (01-DESIGN.md risk R4): a purpose
    segment with 4 tokens reads as an encoded identity, not a purpose."""
    try:
        validate_name("github/pat-personal-main-account")
        raised = False
    except InvalidCredentialName:
        raised = True
    assert raised


def test_empty_name_rejected() -> None:
    try:
        validate_name("")
        raised = False
    except InvalidCredentialName:
        raised = True
    assert raised


def test_overlong_name_rejected() -> None:
    try:
        validate_name("a" * 40 + "/" + "b" * 40)
        raised = False
    except InvalidCredentialName:
        raised = True
    assert raised


def test_non_string_rejected() -> None:
    try:
        validate_name(None)  # type: ignore[arg-type]
        raised = False
    except InvalidCredentialName:
        raised = True
    assert raised


if __name__ == "__main__":
    test_valid_service_purpose_name_passes()
    test_valid_multi_token_segments_pass()
    test_missing_slash_rejected()
    test_uppercase_rejected()
    test_r4_identity_encoding_example_rejected()
    test_empty_name_rejected()
    test_overlong_name_rejected()
    test_non_string_rejected()
    print("test_naming.py passed (8/8)")

"""Runtime job clocks select UTC without changing ingestion semantics."""

from datetime import datetime, timezone
from unittest.mock import patch

import pytest

from pydates import utc_job_timestamp


@pytest.mark.parametrize(
    ("instant", "expected"),
    [
        (datetime(2026, 1, 2, 3, 4, 5, tzinfo=timezone.utc), "20260102030405"),
        (datetime(2024, 2, 29, 0, 0, 0, tzinfo=timezone.utc), "20240229000000"),
        (datetime(2026, 12, 31, 23, 59, 59, 999999, tzinfo=timezone.utc), "20261231235959"),
    ],
)
def test_utc_job_timestamp_uses_explicit_utc(instant: datetime, expected: str) -> None:
    with patch("pydates.job_clock.datetime") as clock:
        clock.now.return_value = instant
        result = utc_job_timestamp()
        clock.now.assert_called_once_with(timezone.utc)
    assert result == expected
    assert len(result) == 14
    assert result.isascii() and result.isdigit()


def test_utc_job_timestamp_reads_clock_on_each_call() -> None:
    with patch("pydates.job_clock.datetime") as clock:
        clock.now.side_effect = [
            datetime(2026, 12, 31, 23, 59, 59, tzinfo=timezone.utc),
            datetime(2027, 1, 1, 0, 0, 0, tzinfo=timezone.utc),
        ]
        assert utc_job_timestamp() == "20261231235959"
        assert utc_job_timestamp() == "20270101000000"
        assert clock.now.call_count == 2


def test_utc_job_timestamp_does_not_claim_uniqueness() -> None:
    with patch("pydates.job_clock.datetime") as clock:
        clock.now.return_value = datetime(2026, 1, 1, tzinfo=timezone.utc)
        assert utc_job_timestamp() == utc_job_timestamp() == "20260101000000"

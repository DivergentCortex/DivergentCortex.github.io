"""Numeric ingestion provenance agrees with Python UNIX timestamp units."""

from pydates import coerce_date, normalize_ingestion_date


def test_epoch_seconds_provenance_and_instant() -> None:
    value = 1767268800
    result = normalize_ingestion_date(value)
    assert result["source_type"] == "epoch-seconds"
    assert result["original"] == value
    assert result["datetime"] == coerce_date("2026-01-01T12:00:00Z")
    assert normalize_ingestion_date(float(value))["source_type"] == "epoch-seconds"

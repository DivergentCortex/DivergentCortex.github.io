"""PostgreSQL SQL construction contracts; no database execution."""
from __future__ import annotations

import unittest
from collections.abc import Sequence
from typing import cast

from pypaths import add_module_path

add_module_path()

from pypostgres import InvalidStatement
from pypostgres.statements import page_metadata, source_statement


class StatementTests(unittest.TestCase):
    def test_positional_parameters_are_not_interpolated_or_duplicated(self) -> None:
        sql = "SELECT sql_field FROM named_view WHERE token = %s ORDER BY sql_field"
        source = source_statement(sql, ["private-canary-value"])
        metadata = page_metadata(source, 3)
        self.assertEqual(metadata.params, ("private-canary-value", 3))
        self.assertNotIn("private-canary-value", metadata.sql)
        self.assertEqual(metadata.sql.count(sql), 1)
        self.assertIn("SELECT * FROM pypostgres_source LIMIT %s", metadata.sql)
        for key in ("returned", "available", "complete"):
            self.assertIn(f"AS {key}", metadata.sql)

    def test_mapping_parameters_keep_names_and_add_only_reserved_limit(self) -> None:
        params = {"filter_value": "private-canary-value"}
        source = source_statement("SELECT original_name FROM named_view", params)
        statement = page_metadata(source, 2)
        self.assertEqual(
            statement.params, {"filter_value": "private-canary-value", "_pypostgres_limit": 2}
        )
        self.assertEqual(params, {"filter_value": "private-canary-value"})
        self.assertIn("LIMIT %(_pypostgres_limit)s", statement.sql)
        self.assertNotIn("private-canary-value", statement.sql)

    def test_source_snapshot_and_collision_refusal(self) -> None:
        values = [3]
        source = source_statement("SELECT original_name", values)
        values.append(4)
        self.assertEqual(source.params, (3,))
        with self.assertRaises(InvalidStatement):
            source_statement("SELECT original_name", {"_pypostgres_limit": 9})
        for sql, params in (("", ()), ("  ", ()), ("SELECT original_name", "not-params")):
            with self.assertRaises(InvalidStatement):
                source_statement(sql, cast(Sequence[object], params))

    def test_limit_binding_uses_the_validated_integer(self) -> None:
        source = source_statement("SELECT original_name", ())
        for params in ((), {}):
            source = source_statement("SELECT original_name", params)
            statement = page_metadata(source, cast(int, 2.0))
            bound = (
                statement.params[-1]
                if isinstance(statement.params, tuple)
                else statement.params["_pypostgres_limit"]
            )
            self.assertEqual(bound, 2)
            self.assertIs(type(bound), int)
        for limit in (0, -1, True, 1.5, float("inf")):
            with self.assertRaises(InvalidStatement):
                page_metadata(source, cast(int, limit))

    def test_sql_syntax_is_not_rewritten_by_a_fake_parser(self) -> None:
        sql = "SELECT original_name, ';' AS punctuation FROM named_view LIMIT 7"
        source = source_statement(sql, ())
        self.assertIn(sql, page_metadata(source, 2).sql)


if __name__ == "__main__":
    unittest.main()

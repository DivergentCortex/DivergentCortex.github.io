# SQL index

This site's tables, seed rows and views. SQL is where every computed value, count, format and status band is produced. The API transports these views unchanged and the frontend renders them.

The current baseline SQL is a dormant example, also copied by explicit standalone scaffolding. The central website's project areas retain their authoritative project databases and calculations; this folder is not a mandate to create a Visage copy of project data.

## What this directory owns

- `*.sql` directly in this directory: this site's tables, seed rows and views, and nothing else.
- The documentation of those objects, in this file.

Nothing executes these files today. The foundation backend's SQLite connector, which rebuilt a database from them on every start, was removed as a competing connector. Database access comes from the canonical Cortex Modules `pypostgres`, cleared for service adoption (#2705); how a site's SQL reaches the database is settled when this site adopts it. `status_cards.sql` is written in SQLite syntax (`printf`) and is revisited at that point.

## What belongs here and what does not

Belongs: a table or view the site needs, the seed rows an example or demo needs, and every calculation behind a number or label on screen.

Does not belong: authoritative domain schemas or views copied from contributing projects, database connectors, or calculations written in routes/pages. Projects own their data and views; Foundation owns reusable API machinery, not domain SQL. See [Module ownership](../../../docs/ARCHITECTURE.md#module-ownership-cortex-modules-foundation-and-site-web).

## Files and views

Every `.sql` file in this directory, and the objects each one creates:

| File | Table | Views | Role |
|---|---|---|---|
| `status_cards.sql` | `status_cards` | `v_status_cards`, `v_status_cards_meta` | Four example status cards. |

The column names of every view are the Rule 0 wire keys. The name a view column carries here is the same name in the API response, the TypeScript interface, the component props and the table headers' data keys. Nothing downstream renames it, changes its case or wraps it. Only human-facing display text (a header or title) may read differently.

| View | File | Reads | Columns, in order | Read by |
|---|---|---|---|---|
| `v_status_cards` | `status_cards.sql` | `status_cards` | `status_card_id`, `status_card_label`, `status_card_value`, `status_card_state`, `status_card_detail` | Nothing today (route archived pending `pypostgres`) |
| `v_status_cards_meta` | `status_cards.sql` | `v_status_cards`, `status_cards` | `returned`, `available`, `complete` | Nothing today (route archived pending `pypostgres`) |

### v_status_cards

One row per status card, display-ready, ordered by `status_card_id`. It reads only the table `status_cards`.

| Column | Computed as |
|---|---|
| `status_card_id` | `status_cards.status_card_id`, unchanged |
| `status_card_label` | `status_cards.status_card_label`, unchanged |
| `status_card_value` | `printf('%g', status_card_amount)` concatenated with `status_card_unit`: the amount followed by its unit text, so `98.2%` or `240 jobs` |
| `status_card_state` | `status_cards.status_card_state`, unchanged. One of `ok`, `warning`, `critical`, `idle`, enforced by a CHECK constraint on the table |
| `status_card_detail` | `printf('Target %g%s. %s', status_card_target, status_card_unit, status_card_note)`: the target with its unit, then the note |

The table columns `status_card_amount`, `status_card_target`, `status_card_unit` and `status_card_note` are inputs to the two formatted columns and are not exposed by the view. The state band is stored as data in the seed rows, so no layer evaluates a threshold.

### v_status_cards_meta

One row that says whether a list is complete. It reads `v_status_cards` and `status_cards`.

| Column | Computed as |
|---|---|
| `returned` | `COUNT(*)` of `v_status_cards`: how many cards the list returned |
| `available` | `COUNT(*)` of `status_cards`: how many cards exist |
| `complete` | `1` when `returned` equals `available`, else `0` |

### status_cards (table)

Not a wire surface, so these names are never sent as-is except through the views. Columns: `status_card_id` (INTEGER primary key), `status_card_label` (TEXT), `status_card_amount` (REAL), `status_card_target` (REAL), `status_card_unit` (TEXT), `status_card_state` (TEXT, CHECK in `ok`, `warning`, `critical`, `idle`), `status_card_note` (TEXT). All are NOT NULL. The file seeds four rows: Ingest rate, Queue depth, Error budget, Active feeds.

## Rules

- Rule 0A: every aggregation, count, sum, rate, group, filter by state, formatted value and status band is computed here, as a column of a view. A route does no arithmetic and no `len()`, and a page does no counting or grouping. A status band derived from a number is a column of the view, for example a `CASE` expression, and is never decided in a route or a page.
- Rule 0: a view column name is the field's one name from SQL to the UI. Choose it for the whole stack, because no later layer may fix it. Use full, specific, snake_case names such as `status_card_value`, not `value`.
- A list view is paired with a `<view>_meta` view carrying `returned`, `available` and `complete`, so a capped or filtered list never looks complete when it is not.
- A formula comes from project documentation. If none defines it, stop and ask for the definition instead of inventing one.
- Dates convert once, at ingestion, before the data reaches the database. A view never converts a date or time zone.
- Store relational data, not serialized JSON in TEXT columns.

## How to add a view

1. Pick the file. A new table and its views go in a new `sql/<resource>.sql`. Copy `status_cards.sql` as the baseline. Choose a file name that sorts after any site file it depends on.
2. Define the table (if any) with explicit types and constraints, then insert seed rows if the site needs them.
3. Define the view with `CREATE VIEW v_<resource> AS SELECT ...`. Put every computed or formatted value in it as a named column. Order the rows in the view with `ORDER BY`, so the route does not sort. Directly above the view, write a comment block that names what it answers, the route that reads it, and its columns, as `status_cards.sql` does.
4. If the view returns a list, add `v_<resource>_meta` with `returned`, `available` and `complete`.
5. Update the two tables in the Files and views section of this file in the same change: the file row, the view row with its columns, and a column table for the view saying what each column computes.
6. Once `pypostgres` is adopted, add the route that reads the view and document it in `../api/index.md`, then check the view through that route: the keys of each row must equal the view's columns.

Shape of a new view:

```sql
CREATE VIEW v_example_rows AS
SELECT
    example_id,
    example_label,
    printf('%g%s', example_amount, example_unit) AS example_value
FROM examples
ORDER BY example_id;
```

## Validate

Not runnable until `pypostgres` is adopted: nothing executes these files. Once a route serves a view, the keys of each row must equal the view's columns listed above, and the top-level `returned`, `available` and `complete` must equal the columns of its `_meta` view.

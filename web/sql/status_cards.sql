-- Example site SQL: status cards. Copy this file as the baseline for a new site table and view.
-- Every formatted or computed value is produced here, in the views.

CREATE TABLE status_cards (
    status_card_id     INTEGER PRIMARY KEY,
    status_card_label  TEXT NOT NULL,
    status_card_amount REAL NOT NULL,
    status_card_target REAL NOT NULL,
    status_card_unit   TEXT NOT NULL,
    status_card_state  TEXT NOT NULL CHECK (status_card_state IN ('ok', 'warning', 'critical', 'idle')),
    status_card_note   TEXT NOT NULL
);

INSERT INTO status_cards
    (status_card_id, status_card_label, status_card_amount, status_card_target, status_card_unit, status_card_state, status_card_note)
VALUES
    (1, 'Ingest rate',  98.2, 95,  '%',        'ok',       'Records accepted in the last interval'),
    (2, 'Queue depth',  240,  200, ' jobs',    'warning',  'Jobs waiting for a worker'),
    (3, 'Error budget', 12.5, 10,  '%',        'critical', 'Share of the budget already spent'),
    (4, 'Active feeds', 0,    0,   ' feeds',   'idle',     'No feed has reported yet');

-- v_status_cards
-- Answers: one row per status card, display-ready. Read by GET /api/status/cards.
-- Columns: status_card_id, status_card_label, status_card_value (amount plus unit),
--          status_card_state (ok|warning|critical|idle), status_card_detail (target and note).
CREATE VIEW v_status_cards AS
SELECT
    status_card_id,
    status_card_label,
    printf('%g', status_card_amount) || status_card_unit AS status_card_value,
    status_card_state,
    printf('Target %g%s. %s', status_card_target, status_card_unit, status_card_note) AS status_card_detail
FROM status_cards
ORDER BY status_card_id;

-- v_status_cards_meta
-- Answers: how many cards the list returned, how many exist, and whether the list is complete.
-- Columns: returned, available, complete (1 when returned equals available, else 0).
CREATE VIEW v_status_cards_meta AS
SELECT
    (SELECT COUNT(*) FROM v_status_cards) AS returned,
    (SELECT COUNT(*) FROM status_cards) AS available,
    (SELECT COUNT(*) FROM v_status_cards) = (SELECT COUNT(*) FROM status_cards) AS complete;

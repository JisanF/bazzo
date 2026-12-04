/*
# Lock visitors table: inserts only through the visitor function

1. Plain-English explanation
- Same fix as the orders table: the `visitors` table allowed anyone with the
  public website key to insert rows directly. This migration removes that
  permission. Visit records can now only be written by the server-side
  track-visitor function, which controls what gets saved.

2. Modified Tables
- `visitors`: drops the "public_insert_visitors" policy. The server function
  uses the service role, so visit tracking keeps working unchanged.

3. Security changes
- Direct inserts by anonymous visitors: BLOCKED (was: allowed for anyone).
- Anonymous read/update/delete: already blocked, remains blocked.

4. Notes
- Idempotent: safe to re-run (IF EXISTS).
*/

DROP POLICY IF EXISTS "public_insert_visitors" ON visitors;

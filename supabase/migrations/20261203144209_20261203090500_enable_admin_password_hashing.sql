/*
# Enable admin password hashing

1. Database Change
- Enables the existing PostgreSQL `pgcrypto` extension.
- This supplies the SHA-256 digest function used by the existing admin password verifier.

2. Security
- No passwords or secrets are stored in this migration.
- The extension is used only by the server-side `admin_login` function.
- No public table access or client permissions are changed.

3. Data Safety
- No tables, rows, columns, orders, products, or sessions are removed.
- The operation is idempotent and safe to apply again.
*/

CREATE EXTENSION IF NOT EXISTS pgcrypto;
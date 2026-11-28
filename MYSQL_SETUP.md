# MySQL setup for FLEXgames

The order form uses a private Node.js API. Browser code sends orders to that API; it never connects to MySQL directly or contains database credentials.

## Local setup

1. Install Node.js 20+ and MySQL 8+.
2. Create the database and table by running `database/schema.sql` with a MySQL user that can create databases and tables.
3. Copy `.env.example` to `.env` and set the MySQL host, username, password, and database name. Keep `.env` private and never commit it.
4. Run `npm install`, then `npm start`.
5. Open `http://localhost:3000`. Check `http://localhost:3000/api/health` for the database connection status.

Orders are inserted with status `PENDING`. Only QRIS and GoPay are accepted by the API; payment status is not verified automatically.

## Hosting

GitHub Pages only hosts static files and cannot run this API or connect to MySQL. Deploy `server.js` to a Node.js host with network access to a MySQL server. The backend host must provide the `MYSQL_*` environment variables and `PORT`.

If the frontend remains on GitHub Pages, set `FRONTEND_ORIGINS` on the API host to the exact frontend origin (for this site: `https://sharpnessx2525-cyber.github.io`). Set the `api-base-url` meta tag in both `index.html` and `elements.html` to the backend base URL, without a trailing slash. The API URL must use HTTPS in production.

Use a dedicated MySQL account with access only to the FLEXgames database. Order records contain player IDs and should be treated as private customer data.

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

GitHub Pages only hosts static files and cannot run this API or connect to MySQL. For Vercel, import the repository, use the project root, and deploy the `flexgames-mysql-vercel` branch as a preview. The root `app.js` entry point serves the frontend and API together. Add the database settings as Vercel environment variables; never commit them or send them in chat:

- `MYSQL_HOST`
- `MYSQL_PORT`
- `MYSQL_USER`
- `MYSQL_PASSWORD`
- `MYSQL_DATABASE`
- `MYSQL_SSL` (`true` when required by the database provider)

The database must accept connections from the deployed API. The application cannot save orders until a real MySQL database is configured.

If the frontend remains on GitHub Pages and the API is hosted separately, set `FRONTEND_ORIGINS` on the API host to the exact frontend origin (for this site: `https://sharpnessx2525-cyber.github.io`). Set the `api-base-url` meta tag in both `index.html` and `elements.html` to the backend base URL, without a trailing slash. The API URL must use HTTPS in production.

Use a dedicated MySQL account with access only to the FLEXgames database. Order records contain player IDs and should be treated as private customer data.

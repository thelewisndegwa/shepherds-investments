# Shepherds Investments

A small read-only contribution dashboard for the group ledger. The public page shows totals, per round and per member charts, and the full payment table. It fetches the latest values from the linked Google Sheet, and dashboard data can be exported as CSV. Use `/admin` to open the source spreadsheet.

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Run `npm run dev` and open `http://localhost:3000`.

## Deploy on Vercel

1. Push this project to a Git provider and import it into Vercel. The default Next.js build settings are sufficient.
2. Ensure the spreadsheet is shared so it can be viewed without signing in. The dashboard reads its CSV export on each request; no Vercel environment variables or database are needed.
3. Visit `/` to view the dashboard or `/admin` to open the spreadsheet. Make changes in Google Sheets; the dashboard reflects them on refresh.

Anyone with access to the deployed dashboard can see the spreadsheet data. Anyone with the spreadsheet link can open it according to its Google sharing permissions.

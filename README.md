# Shepherds Investments

A small contribution dashboard for the group ledger. The public page shows totals, per round and per member charts, and the full payment table. `/admin` is password protected and lets an administrator edit member names, amounts, and rounds. Dashboard data can be exported as CSV.

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SECRET` to private values.
4. Run `npm run dev` and open `http://localhost:3000`.

The initial data is the spreadsheet snapshot in `lib/seed.ts`. Without a Blob store, local edits are saved in `.data/ledger.json`.

## Deploy on Vercel

1. Push this project to a Git provider and import it into Vercel. The default Next.js build settings are sufficient.
2. In Vercel project settings, add `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SECRET` for Production (and Preview if previews should be editable). Use your chosen credentials and a strong session secret. Redeploy after setting them.
3. In Vercel Storage, create a Blob store and connect it to the project. This provides `BLOB_READ_WRITE_TOKEN` so ledger updates persist across deployments and serverless instances.
4. Visit `/admin`, sign in, and save a small change. Then confirm it appears on `/` and survives a page refresh.

The app starts from the included spreadsheet data until the first successful admin save. Keep the Blob store connected before enabling edits in a deployed environment; Vercel's local filesystem is not persistent.

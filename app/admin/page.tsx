import { SiteHeader } from "@/components/SiteHeader";

const spreadsheetUrl =
  "https://docs.google.com/spreadsheets/d/10Yaoj-AjV9RlULSSkz99y027FHCc3LRcg4tw3MtH4sw/edit?gid=0#gid=0";

export default function AdminPage() {
  return (
    <main className="page">
      <SiteHeader current="admin" />
      <section className="panel editor-panel">
        <h2>Manage contributions in Google Sheets</h2>
        <p>
          This dashboard reads the spreadsheet directly and is read-only. Edit contributions in the
          source sheet; updates appear on the dashboard when it is refreshed.
        </p>
        <a className="btn primary" href={spreadsheetUrl} target="_blank" rel="noreferrer">
          Open source spreadsheet
        </a>
      </section>
    </main>
  );
}

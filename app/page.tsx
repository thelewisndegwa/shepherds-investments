import { SiteHeader } from "@/components/SiteHeader";
import { readLedger } from "@/lib/store";
import { formatAmount, shortRoundLabel, summarize } from "@/lib/stats";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const ledger = await readLedger();
  const stats = summarize(ledger);
  const visibleRoundIndexes = ledger.rounds
    .map((_, index) => index)
    .filter((index) => stats.roundTotals[index] > 0);
  const membersByTotal = ledger.members
    .map((member, index) => ({ member, index }))
    .sort((a, b) => stats.memberTotals[b.index] - stats.memberTotals[a.index]);
  const maxRound = Math.max(...visibleRoundIndexes.map((index) => stats.roundTotals[index]), 1);
  const maxMember = Math.max(...stats.memberTotals, 1);

  return (
    <main className="page">
      <SiteHeader current="dashboard" />

      <section className="stats">
        <article className="stat-card">
          <span>Total collected</span>
          <strong>Ksh {formatAmount(stats.total)}</strong>
        </article>
        <article className="stat-card">
          <span>Members</span>
          <strong>{stats.memberCount}</strong>
        </article>
        <article className="stat-card">
          <span>Average per member</span>
          <strong>Ksh {formatAmount(stats.average)}</strong>
        </article>
        <article className="stat-card">
          <span>Highest contributor</span>
          <strong>{stats.highest?.name ?? "—"}</strong>
          <em>{stats.highest ? `Ksh ${formatAmount(stats.highest.total)}` : ""}</em>
        </article>
      </section>

      <section className="panels">
        <article className="panel">
          <h2>Collected per round</h2>
          <div className="column-chart" role="img" aria-label="Amount collected in each round">
            {visibleRoundIndexes.map((index) => {
              const round = ledger.rounds[index];
              const amount = stats.roundTotals[index] ?? 0;
              const height = amount === 0 ? 2 : Math.max(8, (amount / maxRound) * 100);
              return (
                <div className="column" key={`${round}-${index}`}>
                  <span className="column-value">{amount > 0 ? formatAmount(amount) : ""}</span>
                  <div className="column-bar-wrap">
                    <div className="column-bar" style={{ height: `${height}%` }} />
                  </div>
                  <span className="column-label">{shortRoundLabel(round, index)}</span>
                </div>
              );
            })}
          </div>
        </article>

        <article className="panel">
          <h2>Total paid by member</h2>
          <div className="bar-list">
            {membersByTotal.map(({ member, index }) => {
              const amount = stats.memberTotals[index] ?? 0;
              const width = (amount / maxMember) * 100;
              return (
                <div className="bar-row" key={member.name}>
                  <span className="bar-name">{member.name}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${width}%` }} />
                  </div>
                  <span className="bar-amount">{formatAmount(amount)}</span>
                </div>
              );
            })}
            {ledger.members.length === 0 && <p className="empty">No members yet.</p>}
          </div>
        </article>
      </section>

      <section className="panel table-panel">
        <h2>Payments by member and round</h2>
        <p className="table-hint">Swipe horizontally to see every round and the totals.</p>
        <div className="table-scroll">
          <table aria-label="Payments by member and round">
            <thead>
              <tr>
                <th>Member</th>
                {visibleRoundIndexes.map((index) => (
                  <th key={ledger.rounds[index]}>{ledger.rounds[index]}</th>
                ))}
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {membersByTotal.map(({ member, index }) => (
                <tr key={member.name}>
                  <td className="name-cell">{member.name}</td>
                  {visibleRoundIndexes.map((roundIndex) => {
                    const amount = member.amounts[roundIndex] ?? 0;
                    return (
                    <td key={roundIndex}>{amount > 0 ? formatAmount(amount) : "—"}</td>
                    );
                  })}
                  <td className="total-cell">{formatAmount(stats.memberTotals[index] ?? 0)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th>Total</th>
                {visibleRoundIndexes.map((index) => (
                  <th key={index}>{formatAmount(stats.roundTotals[index])}</th>
                ))}
                <th>{formatAmount(stats.total)}</th>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </main>
  );
}

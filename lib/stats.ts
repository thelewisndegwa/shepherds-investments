import type { Ledger, LedgerStats } from "./types";

export function formatAmount(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

export function shortRoundLabel(label: string, index: number): string {
  if (/initial/i.test(label)) return "Initial";
  const match = label.match(/(\d+)/);
  if (match) return `R${match[1]}`;
  return `R${index + 1}`;
}

export function summarize(ledger: Ledger): LedgerStats {
  const memberTotals = ledger.members.map((member) =>
    member.amounts.reduce((sum, amount) => sum + amount, 0),
  );
  const roundTotals = ledger.rounds.map((_, index) =>
    ledger.members.reduce((sum, member) => sum + (member.amounts[index] ?? 0), 0),
  );
  const total = memberTotals.reduce((sum, amount) => sum + amount, 0);
  let highest: LedgerStats["highest"] = null;
  memberTotals.forEach((amount, index) => {
    if (!highest || amount > highest.total) {
      highest = { name: ledger.members[index]?.name || "—", total: amount };
    }
  });
  return {
    total,
    memberCount: ledger.members.length,
    average: ledger.members.length ? Math.round(total / ledger.members.length) : 0,
    highest,
    roundTotals,
    memberTotals,
  };
}

export function normalizeLedger(input: unknown): Ledger {
  if (!input || typeof input !== "object") {
    throw new Error("The contribution sheet is missing.");
  }
  const record = input as { rounds?: unknown; members?: unknown };
  if (!Array.isArray(record.rounds)) {
    throw new Error("The round list is missing.");
  }
  if (record.rounds.length > 24) {
    throw new Error("Keep the sheet to 24 rounds or fewer.");
  }
  const rounds = record.rounds.map((round, index) => {
    const label = String(round ?? "").trim();
    if (!label) throw new Error(`Round ${index + 1} needs a name.`);
    if (label.length > 40) throw new Error("Round names must be 40 characters or fewer.");
    return label;
  });
  if (!Array.isArray(record.members)) {
    throw new Error("The member list is missing.");
  }
  if (record.members.length > 100) {
    throw new Error("Keep the sheet to 100 members or fewer.");
  }
  const seen = new Set<string>();
  const members = record.members.map((member, index) => {
    if (!member || typeof member !== "object") {
      throw new Error(`Member ${index + 1} is invalid.`);
    }
    const row = member as { name?: unknown; amounts?: unknown };
    const name = String(row.name ?? "").trim();
    if (!name) throw new Error(`Member ${index + 1} needs a name.`);
    if (name.length > 80) throw new Error("Member names must be 80 characters or fewer.");
    const key = name.toLowerCase();
    if (seen.has(key)) throw new Error(`${name} is listed more than once.`);
    seen.add(key);
    if (!Array.isArray(row.amounts)) {
      throw new Error(`Enter amounts for ${name}.`);
    }
    const rawAmounts = row.amounts as unknown[];
    const amounts = rounds.map((_, roundIndex) => {
      const raw = rawAmounts[roundIndex];
      const amount = raw === "" || raw === null || raw === undefined ? 0 : Number(raw);
      if (!Number.isFinite(amount) || amount < 0) {
        throw new Error(`Amounts for ${name} must be zero or a positive number.`);
      }
      if (amount > 100_000_000) {
        throw new Error(`An amount for ${name} is too large.`);
      }
      return Math.round(amount);
    });
    return { name, amounts };
  });
  const activeRoundIndexes = rounds
    .map((_, index) => index)
    .filter((index) => members.some((member) => member.amounts[index] > 0));
  return {
    rounds: activeRoundIndexes.map((index) => rounds[index]),
    members: members.map((member) => ({
      ...member,
      amounts: activeRoundIndexes.map((index) => member.amounts[index]),
    })),
  };
}

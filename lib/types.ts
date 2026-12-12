export type Ledger = {
  rounds: string[];
  members: { name: string; amounts: number[] }[];
};

export type LedgerStats = {
  total: number;
  memberCount: number;
  average: number;
  highest: { name: string; total: number } | null;
  roundTotals: number[];
  memberTotals: number[];
};

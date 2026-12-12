import type { Ledger } from "./types";

/** Figures from the group spreadsheet. Blank cells are stored as 0. */
export const seedLedger: Ledger = {
  rounds: [
    "Initial investment",
    "Round 2",
    "Round 3",
    "Round 4",
  ],
  members: [
    { name: "Peter Kanyi", amounts: [30000, 10000, 10000, 2500] },
    { name: "Mariga Mwangi", amounts: [30000, 10000, 6000, 0] },
    { name: "David Wachira", amounts: [30000, 10000, 3000, 0] },
    { name: "Peter Mwai", amounts: [30000, 10000, 0, 0] },
    { name: "Isaac Njenga", amounts: [30000, 10000, 0, 0] },
    { name: "Brian Kamau", amounts: [30000, 10000, 0, 0] },
    { name: "Allan Kahuro", amounts: [30000, 10000, 10000, 10000] },
    { name: "Lewis Ndegwa", amounts: [30000, 10000, 5000, 0] },
    { name: "Kevin Wairagu", amounts: [30000, 10000, 0, 0] },
  ],
};

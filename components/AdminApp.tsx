"use client";

import { useEffect, useMemo, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { formatAmount, summarize } from "@/lib/stats";
import type { Ledger } from "@/lib/types";

const emptyLedger: Ledger = { rounds: ["Initial investment"], members: [] };

export function AdminApp() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [draft, setDraft] = useState<Ledger>(emptyLedger);
  const [baseline, setBaseline] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const auth = await fetch("/api/auth").then((response) => response.json());
      if (cancelled) return;
      setAuthed(Boolean(auth.ok));
      if (auth.ok) {
        const ledger = (await fetch("/api/ledger").then((response) => response.json())) as Ledger;
        if (cancelled) return;
        setDraft(ledger);
        setBaseline(JSON.stringify(ledger));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const dirty = useMemo(() => JSON.stringify(draft) !== baseline, [draft, baseline]);
  const preview = useMemo(() => summarize(draft), [draft]);

  async function signIn(event: React.FormEvent) {
    event.preventDefault();
    setSigningIn(true);
    setLoginError("");
    const response = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setLoginError(body.error || "Could not sign in.");
      setSigningIn(false);
      return;
    }
    const ledger = (await fetch("/api/ledger").then((response) => response.json())) as Ledger;
    setDraft(ledger);
    setBaseline(JSON.stringify(ledger));
    setAuthed(true);
    setUsername("");
    setPassword("");
    setSigningIn(false);
  }

  async function signOut() {
    await fetch("/api/auth", { method: "DELETE" });
    setAuthed(false);
    setDraft(emptyLedger);
    setBaseline("");
  }

  function updateRound(index: number, label: string) {
    setDraft((current) => {
      const rounds = [...current.rounds];
      rounds[index] = label;
      return { ...current, rounds };
    });
  }

  function updateMember(index: number, name: string) {
    setDraft((current) => {
      const members = current.members.map((member, memberIndex) =>
        memberIndex === index ? { ...member, name } : member,
      );
      return { ...current, members };
    });
  }

  function updateAmount(memberIndex: number, roundIndex: number, raw: string) {
    const amount = raw.trim() === "" ? 0 : Number(raw);
    setDraft((current) => {
      const members = current.members.map((member, index) => {
        if (index !== memberIndex) return member;
        const amounts = [...member.amounts];
        amounts[roundIndex] = Number.isFinite(amount) ? amount : 0;
        return { ...member, amounts };
      });
      return { ...current, members };
    });
  }

  function addMember() {
    setDraft((current) => ({
      ...current,
      members: [...current.members, { name: "", amounts: current.rounds.map(() => 0) }],
    }));
  }

  function removeMember(index: number) {
    const name = draft.members[index]?.name || "this member";
    if (!window.confirm(`Remove ${name} from the sheet?`)) return;
    setDraft((current) => ({
      ...current,
      members: current.members.filter((_, memberIndex) => memberIndex !== index),
    }));
  }

  function addRound() {
    if (draft.rounds.length >= 24) {
      setError("Keep the sheet to 24 rounds or fewer.");
      return;
    }
    setDraft((current) => {
      const nextNumber = current.rounds.length + 1;
      return {
        rounds: [...current.rounds, `Round ${nextNumber}`],
        members: current.members.map((member) => ({
          ...member,
          amounts: [...member.amounts, 0],
        })),
      };
    });
  }

  function removeRound(index: number) {
    if (draft.rounds.length === 1) return;
    const label = draft.rounds[index] || "this round";
    if (!window.confirm(`Remove ${label}? Amounts in that column will be deleted.`)) return;
    setDraft((current) => ({
      rounds: current.rounds.filter((_, roundIndex) => roundIndex !== index),
      members: current.members.map((member) => ({
        ...member,
        amounts: member.amounts.filter((_, roundIndex) => roundIndex !== index),
      })),
    }));
  }

  function discard() {
    if (!baseline) return;
    setDraft(JSON.parse(baseline) as Ledger);
    setError("");
    setStatus("Changes discarded.");
  }

  async function save() {
    setSaving(true);
    setError("");
    setStatus("");
    const response = await fetch("/api/ledger", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const body = (await response.json()) as Ledger & { error?: string };
    if (!response.ok) {
      setError(body.error || "Could not save.");
      setSaving(false);
      return;
    }
    setDraft(body);
    setBaseline(JSON.stringify(body));
    setStatus("Saved. The dashboard is updated.");
    setSaving(false);
  }

  if (authed === null) {
    return (
      <main className="page">
        <SiteHeader current="admin" />
        <p className="loading">Loading admin…</p>
      </main>
    );
  }

  if (!authed) {
    return (
      <main className="page">
        <SiteHeader current="admin" />
        <form className="login-card" onSubmit={signIn}>
          <h2>Admin sign in</h2>
          <p>Enter your admin username and password to update contributions.</p>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {loginError && <p className="form-error">{loginError}</p>}
          <button className="btn primary" type="submit" disabled={signingIn || !username || !password}>
            {signingIn ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="page">
      <SiteHeader current="admin" />
      <section className="panel editor-panel">
        <div className="editor-heading">
          <div>
            <h2>Update contributions</h2>
            <p>Edit amounts, then press Save. The dashboard updates as soon as you save.</p>
          </div>
          <button className="btn ghost" type="button" onClick={signOut}>
            Sign out
          </button>
        </div>

        <div className="table-scroll">
          <table className="editor-table">
            <thead>
              <tr>
                <th>Member</th>
                {draft.rounds.map((round, index) => (
                  <th key={index}>
                    <input
                      aria-label={`Round ${index + 1} name`}
                      value={round}
                      onChange={(event) => updateRound(index, event.target.value)}
                    />
                    {draft.rounds.length > 1 && (
                      <button
                        className="icon-btn"
                        type="button"
                        aria-label={`Remove ${round || "round"}`}
                        onClick={() => removeRound(index)}
                      >
                        ×
                      </button>
                    )}
                  </th>
                ))}
                <th>Total</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {draft.members.map((member, memberIndex) => (
                <tr key={memberIndex}>
                  <td>
                    <input
                      aria-label={`Member ${memberIndex + 1} name`}
                      value={member.name}
                      placeholder="Member name"
                      onChange={(event) => updateMember(memberIndex, event.target.value)}
                    />
                  </td>
                  {draft.rounds.map((_, roundIndex) => (
                    <td key={roundIndex}>
                      <input
                        aria-label={`${member.name || "Member"} ${draft.rounds[roundIndex]}`}
                        inputMode="numeric"
                        value={member.amounts[roundIndex] ?? 0}
                        onChange={(event) => updateAmount(memberIndex, roundIndex, event.target.value)}
                      />
                    </td>
                  ))}
                  <td className="total-cell">{formatAmount(preview.memberTotals[memberIndex] ?? 0)}</td>
                  <td>
                    <button
                      className="icon-btn"
                      type="button"
                      aria-label={`Remove ${member.name || "member"}`}
                      onClick={() => removeMember(memberIndex)}
                    >
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th>Total</th>
                {preview.roundTotals.map((amount, index) => (
                  <th key={index}>{formatAmount(amount)}</th>
                ))}
                <th>{formatAmount(preview.total)}</th>
                <th />
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="editor-actions">
          <button className="btn ghost" type="button" onClick={addMember}>
            + Add member
          </button>
          <button className="btn ghost" type="button" onClick={addRound}>
            + Add round
          </button>
          <button className="btn ghost" type="button" onClick={discard} disabled={!dirty || saving}>
            Discard changes
          </button>
          <button className="btn primary" type="button" onClick={save} disabled={!dirty || saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
        {error && <p className="form-error">{error}</p>}
        {status && <p className="form-status">{status}</p>}
      </section>
    </main>
  );
}

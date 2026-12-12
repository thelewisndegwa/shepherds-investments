import { promises as fs } from "fs";
import path from "path";
import { seedLedger } from "./seed";
import { normalizeLedger } from "./stats";
import type { Ledger } from "./types";

const LOCAL_PATH = path.join(process.cwd(), ".data", "ledger.json");
const BLOB_PATH = "shepherds/ledger.json";

type BlobAccess = "public" | "private";

function blobAccess(): BlobAccess | null {
  if (process.env.BLOB_READ_WRITE_TOKEN) return "public";
  if (process.env.BLOB_STORE_ID) return "private";
  return null;
}

async function readBlob(access: BlobAccess): Promise<Ledger | null> {
  const { get } = await import("@vercel/blob");
  const result = await get(BLOB_PATH, {
    access,
    useCache: false,
  });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  const text = await new Response(result.stream).text();
  return normalizeLedger(JSON.parse(text));
}

export async function readLedger(): Promise<Ledger> {
  const access = blobAccess();
  if (access) {
    try {
      const stored = await readBlob(access);
      if (stored) return stored;
    } catch (error) {
      console.error("Could not read the saved sheet", error);
    }
  } else {
    try {
      const text = await fs.readFile(LOCAL_PATH, "utf8");
      return normalizeLedger(JSON.parse(text));
    } catch {
      // First run uses the spreadsheet seed.
    }
  }
  return structuredClone(seedLedger);
}

export async function writeLedger(ledger: Ledger): Promise<Ledger> {
  const normalized = normalizeLedger(ledger);
  const body = JSON.stringify(normalized);
  const access = blobAccess();
  if (access) {
    const { put } = await import("@vercel/blob");
    await put(BLOB_PATH, body, {
      access,
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 0,
    });
    return normalized;
  }
  if (process.env.VERCEL) {
    throw new Error(
      "Saving needs a Vercel Blob store. In the Vercel project open Storage, create a Blob store, connect it, then redeploy.",
    );
  }
  await fs.mkdir(path.dirname(LOCAL_PATH), { recursive: true });
  await fs.writeFile(LOCAL_PATH, JSON.stringify(normalized, null, 2), "utf8");
  return normalized;
}

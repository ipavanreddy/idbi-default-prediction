import "server-only";
// accounts.json (~5 MB) is imported ONLY here, in a server-only module, so it is
// traced into the deployment and bundled into the server chunk — never the client.
// Routes that don't need per-account detail must not import this file.
import accountsJson from "@/data/accounts.json";
import type { AccountDetail } from "./types";

const accounts = accountsJson as unknown as Record<string, AccountDetail>;

export function getAccount(id: string): AccountDetail | null {
  return accounts[id] ?? null;
}

export function getAllAccountIds(): string[] {
  return Object.keys(accounts);
}

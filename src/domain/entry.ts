import { normPayee } from './ledger';
import { Money, type Cents } from './money';
import type { Transaction } from './types';

export interface Prefill {
  amount?: Cents; // positive magnitude
  payee?: string;
  account?: string;
  category?: string;
  income?: boolean;
  note?: string;
}

/**
 * Reads what an iOS Shortcut (or a person) copied: "3.20;Starbucks", "Starbucks €3.20",
 * "€ 12,50 LIDL", "+1500 Salary". Returns undefined when there's no amount.
 */
export function parseClip(text: string): Prefill | undefined {
  const t = text.trim().slice(0, 200);
  if (!t) return undefined;
  const parts = t.split(/[;|\n\t]/).map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) {
    const ai = parts.findIndex((p) => Money.parse(p) !== undefined);
    if (ai >= 0) {
      const raw = parts[ai]!;
      const v = Money.parse(raw)!;
      const rest = parts.filter((_, i) => i !== ai);
      return { amount: Math.abs(v), ...(rest[0] ? { payee: rest[0] } : {}), ...(/^\+/.test(raw) ? { income: true } : {}) };
    }
  }
  const m = t.match(/([+\-−]?\s*[€$£]?\s*\d[\d.,\s]*\d|[+\-−]?\s*[€$£]?\s*\d)\s*(€|eur|usd|\$|£)?/i);
  if (!m) return undefined;
  const v = Money.parse(m[0]);
  if (v === undefined) return undefined;
  const payee = (t.slice(0, m.index) + ' ' + t.slice(m.index! + m[0].length)).replace(/\s+/g, ' ').trim();
  return { amount: Math.abs(v), ...(payee ? { payee } : {}), ...(/^\s*\+/.test(m[0]) ? { income: true } : {}) };
}

/** Prefill from a deep link query: #/add?amount=3.20&payee=Starbucks&account=card&category=coffee&type=income */
export function parseQuery(q: string): Prefill {
  const p = new URLSearchParams(q.replace(/^\?/, ''));
  const out: Prefill = {};
  const a = p.get('amount');
  if (a) {
    const v = Money.parse(a);
    if (v !== undefined) {
      out.amount = Math.abs(v);
      if (v > 0 && /^\+/.test(a.trim())) out.income = true;
    }
  }
  const s = (k: string) => p.get(k)?.trim().slice(0, 80) || undefined;
  if (s('payee')) out.payee = s('payee')!;
  if (s('account')) out.account = s('account')!;
  if (s('category')) out.category = s('category')!;
  if (s('note')) out.note = s('note')!;
  if (p.get('type') === 'income') out.income = true;
  return out;
}

export interface PayeeHint {
  payee: string;
  count: number;
  lastAmount: Cents;
  categoryId?: string;
  accountId: string;
}

/** Payee autocomplete: prefix/substring matches ranked by frequency, then recency. */
export function payeeSuggestions(txs: Transaction[], query: string, limit = 5): PayeeHint[] {
  const q = normPayee(query);
  const by = new Map<string, PayeeHint & { last: string }>();
  for (const t of txs) {
    if (!t.payee || t.transferId) continue;
    const k = normPayee(t.payee);
    if (!k || (q && !k.includes(q))) continue;
    const h = by.get(k);
    if (!h) by.set(k, { payee: t.payee, count: 1, lastAmount: t.amount, accountId: t.accountId, last: t.date, ...(t.categoryId ? { categoryId: t.categoryId } : {}) });
    else {
      h.count++;
      if (t.date >= h.last) Object.assign(h, { payee: t.payee, lastAmount: t.amount, accountId: t.accountId, last: t.date, categoryId: t.categoryId ?? h.categoryId });
    }
  }
  return [...by.entries()]
    .sort(([ka, a], [kb, b]) => Number(kb.startsWith(q)) - Number(ka.startsWith(q)) || b.count - a.count || (a.last < b.last ? 1 : -1))
    .slice(0, limit)
    .map(([, { last: _last, ...h }]) => h);
}

/** Category ids ordered by most recent use, for the Add grid. */
export function recentCategories(txs: Transaction[], limit = 50): string[] {
  const seen = new Map<string, number>();
  for (const t of txs) {
    if (!t.categoryId) continue;
    const k = t.createdAt;
    if ((seen.get(t.categoryId) ?? -1) < k) seen.set(t.categoryId, k);
  }
  return [...seen.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([id]) => id);
}

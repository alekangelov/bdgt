import { Dexie, type EntityTable } from 'dexie';
import type { Mapping } from '../domain/csv';
import type { ISODate } from '../domain/dates';
import type { Cents } from '../domain/money';
import type { Account, Budget, Category, Checkin, Goal, QuickPayee, Recurring, Rule, Snapshot, Transaction, Wish } from '../domain/types';

export interface AppSettings {
  id: 'main';
  currency: string;
  /** Payday: the budget period starts on this day of the month (1–31). */
  monthStartDay: number;
  /** Planned monthly take-home income. */
  income?: Cents;
  /** For "hours of work" in Can I afford it. */
  hoursPerMonth: number;
  onboarded: boolean;
  /** Budgeting (and rollover) counts from this day. */
  startedOn: ISODate;
  /** Milestones already shown, with when they were first seen. undefined = first run, mark silently. */
  celebrated?: { id: string; at: number }[];
  lastBackupAt?: number;
  /** Subscription-detective suggestions the user dismissed (normalised payees). */
  dismissed: string[];
  /** CSV column mappings by header signature. */
  csvMappings: Record<string, Mapping & { accountId?: string }>;
  defaultAccountId?: string;
  /** Wishlist cool-off. */
  coolOffHours: number;
}

export type BdgtDB = Dexie & {
  settings: EntityTable<AppSettings, 'id'>;
  accounts: EntityTable<Account, 'id'>;
  categories: EntityTable<Category, 'id'>;
  transactions: EntityTable<Transaction, 'id'>;
  budgets: EntityTable<Budget, 'id'>;
  recurring: EntityTable<Recurring, 'id'>;
  goals: EntityTable<Goal, 'id'>;
  snapshots: EntityTable<Snapshot, 'id'>;
  quickPayees: EntityTable<QuickPayee, 'id'>;
  rules: EntityTable<Rule, 'id'>;
  wishes: EntityTable<Wish, 'id'>;
  checkins: EntityTable<Checkin, 'date'>;
};

export const TABLES = ['settings', 'accounts', 'categories', 'transactions', 'budgets', 'recurring', 'goals', 'snapshots', 'quickPayees', 'rules', 'wishes', 'checkins'] as const;
export type TableName = (typeof TABLES)[number];
export const SCHEMA_VERSION = 1;

export function createDb(name = 'bdgt'): BdgtDB {
  const db = new Dexie(name) as BdgtDB;
  db.version(SCHEMA_VERSION).stores({
    settings: 'id',
    accounts: 'id',
    categories: 'id, group',
    transactions: 'id, date, accountId, categoryId, transferId, recurringId, importHash',
    budgets: 'id, period, categoryId',
    recurring: 'id, nextDate',
    goals: 'id',
    snapshots: 'id, accountId, date',
    quickPayees: 'id',
    rules: 'id',
    wishes: 'id, status',
    checkins: 'date',
  });
  return db;
}

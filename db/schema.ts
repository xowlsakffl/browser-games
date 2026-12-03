import { sql } from 'drizzle-orm';
import { check, index, integer, primaryKey, real, sqliteTable, sqliteView, text } from 'drizzle-orm/sqlite-core';

export const readingDays = sqliteTable('reading_days', {
  day: text('day').primaryKey(),
  salt: text('salt').notNull(),
});

export const auctionProgress = sqliteTable('auction_progress', {
  browserId: text('browser_id').primaryKey(),
  milestone: integer('milestone').notNull(),
}, table => [check('auction_progress_milestone', sql`${table.milestone} IN (1, 5, 10)`)]);

export const auctionRetention = sqliteView('auction_retention', {
  firstRound: integer('first_round'), fifthRound: integer('fifth_round'), tenthRound: integer('tenth_round'),
  fifthPct: real('fifth_pct'), tenthPct: real('tenth_pct'),
}).as(sql`SELECT
  COUNT(*) AS first_round,
  COUNT(*) FILTER (WHERE milestone >= 5) AS fifth_round,
  COUNT(*) FILTER (WHERE milestone = 10) AS tenth_round,
  ROUND(100.0 * COUNT(*) FILTER (WHERE milestone >= 5) / NULLIF(COUNT(*), 0), 1) AS fifth_pct,
  ROUND(100.0 * COUNT(*) FILTER (WHERE milestone = 10) / NULLIF(COUNT(*), 0), 1) AS tenth_pct
FROM auction_progress`);

export const readingAttempts = sqliteTable('reading_attempts', {
  day: text('day').notNull(),
  requestId: text('request_id').notNull(),
  actor: text('actor').notNull(),
}, table => [
  primaryKey({ columns: [table.day, table.requestId] }),
  index('reading_attempts_day_actor').on(table.day, table.actor),
]);

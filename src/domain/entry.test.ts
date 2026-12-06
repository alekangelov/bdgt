import { describe, expect, test } from 'vitest';
import { parseClip, parseQuery, payeeSuggestions } from './entry';
import { tx } from './fixtures';

describe('clipboard and links', () => {
  test.each([
    ['3.20;Starbucks', { amount: 320, payee: 'Starbucks' }],
    ['Starbucks;3,20', { amount: 320, payee: 'Starbucks' }],
    ['Starbucks €3.20', { amount: 320, payee: 'Starbucks' }],
    ['€ 12,50 LIDL', { amount: 1250, payee: 'LIDL' }],
    ['+1500 Salary', { amount: 150000, payee: 'Salary', income: true }],
    ['4.5', { amount: 450 }],
  ])('%s', (s, want) => expect(parseClip(s)).toEqual(want));
  test('no amount', () => expect(parseClip('hello')).toBeUndefined());
  test('query', () => {
    expect(parseQuery('?amount=3.20&payee=Starbucks&account=card')).toEqual({ amount: 320, payee: 'Starbucks', account: 'card' });
    expect(parseQuery('amount=-4,50')).toEqual({ amount: 450 });
    expect(parseQuery('amount=abc')).toEqual({});
  });
});

test('payee suggestions rank prefix, frequency, recency', () => {
  const txs = [tx('2026-12-01', -320, 'coffee', { payee: 'Starbucks' }), tx('2026-12-02', -350, 'coffee', { payee: 'Starbucks' }), tx('2026-12-03', -2000, 'food', { payee: 'Bistro Star' })];
  const s = payeeSuggestions(txs, 'star');
  expect(s.map((h) => h.payee)).toEqual(['Starbucks', 'Bistro Star']);
  expect(s[0]).toMatchObject({ count: 2, lastAmount: -350, categoryId: 'coffee' });
});

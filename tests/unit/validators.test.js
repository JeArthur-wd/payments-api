const { validateAmount, validateCurrency, validateEmail, generateId } = require('../../src/utils/validators');

describe('validateAmount', () => {
  test('returns true for 100', () => {
    expect(validateAmount(100)).toBe(true);
  });
  test('returns true for 1 (minimum boundary)', () => {
    expect(validateAmount(1)).toBe(true);
  });
  test('returns false for 0', () => {
    expect(validateAmount(0)).toBe(false);
  });
  test('returns false for -1', () => {
    expect(validateAmount(-1)).toBe(false);
  });
  test('returns false for 9.99 (decimal)', () => {
    expect(validateAmount(9.99)).toBe(false);
  });
  test('returns false for null', () => {
    expect(validateAmount(null)).toBe(false);
  });
  test('returns false for a string "100"', () => {
    expect(validateAmount('100')).toBe(false);
  });
});

describe('validateCurrency', () => {
  test('returns true for "usd"', () => {
    expect(validateCurrency('usd')).toBe(true);
  });
  test('returns false for "us" (too short)', () => {
    expect(validateCurrency('us')).toBe(false);
  });
  test('returns false for "usdd" (too long)', () => {
    expect(validateCurrency('usdd')).toBe(false);
  });
  test('returns false for empty string', () => {
    expect(validateCurrency('')).toBe(false);
  });
});

describe('validateEmail', () => {
  test('returns true for "alice@example.com"', () => {
    expect(validateEmail('alice@example.com')).toBe(true);
  });
  test('returns false for string with no "@"', () => {
    expect(validateEmail('aliceexample.com')).toBe(false);
  });
  test('returns false for empty string', () => {
    expect(validateEmail('')).toBe(false);
  });
});

describe('generateId', () => {
  test('returns a string starting with the given prefix', () => {
    expect(generateId('pay')).toMatch(/^pay_/);
  });
  test('returns a different value on each call', () => {
    expect(generateId('pay')).not.toBe(generateId('pay'));
  });
});
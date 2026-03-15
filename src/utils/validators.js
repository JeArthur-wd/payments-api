function validateAmount(amount) {
  return Number.isInteger(amount) && amount >= 1;
}

function validateCurrency(currency) {
  return typeof currency === 'string' && currency.length === 3;
}

function validateEmail(email) {
  return typeof email === 'string' && email.includes('@') && email.includes('.');
}

function generateId(prefix) {
  return `${prefix}_${Math.random().toString(36).substr(2, 9)}`;
}

module.exports = { validateAmount, validateCurrency, validateEmail, generateId };
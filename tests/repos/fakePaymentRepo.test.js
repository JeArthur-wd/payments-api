const FakePaymentRepo = require('../../src/repos/fakePaymentRepo');

describe('FakePaymentRepo', () => {
  let repo;

  beforeEach(() => {
    repo = new FakePaymentRepo();
  });

  test('saveCustomer stores a customer so findCustomerById returns it', () => {
    repo.saveCustomer({ id: 'cus_1', name: 'Alice', email: 'alice@example.com' });
    expect(repo.findCustomerById('cus_1')).toEqual({ id: 'cus_1', name: 'Alice', email: 'alice@example.com' });
  });

  test('findCustomerById returns null for unknown id', () => {
    expect(repo.findCustomerById('unknown')).toBeNull();
  });

  test('findCustomerByEmail returns customer when email matches', () => {
    repo.saveCustomer({ id: 'cus_1', name: 'Alice', email: 'alice@example.com' });
    expect(repo.findCustomerByEmail('alice@example.com')).toEqual({ id: 'cus_1', name: 'Alice', email: 'alice@example.com' });
  });

  test('findCustomerByEmail returns null when email does not match', () => {
    expect(repo.findCustomerByEmail('nobody@example.com')).toBeNull();
  });

  test('savePayment stores a payment so findPaymentById returns it', () => {
    repo.savePayment({ id: 'pay_1', amount: 1000, status: 'pending' });
    expect(repo.findPaymentById('pay_1')).toEqual({ id: 'pay_1', amount: 1000, status: 'pending' });
  });

  test('findPaymentsByCustomer returns only payments for the given customerId', () => {
    repo.savePayment({ id: 'pay_1', customerId: 'cus_1', amount: 1000, status: 'pending' });
    repo.savePayment({ id: 'pay_2', customerId: 'cus_2', amount: 2000, status: 'pending' });
    expect(repo.findPaymentsByCustomer('cus_1')).toHaveLength(1);
  });

  test('findRefundsByPayment returns all refunds linked to a payment', () => {
    repo.saveRefund({ id: 'ref_1', paymentId: 'pay_1', amount: 500 });
    repo.saveRefund({ id: 'ref_2', paymentId: 'pay_1', amount: 300 });
    expect(repo.findRefundsByPayment('pay_1')).toHaveLength(2);
  });

  test('clear empties all stored data', () => {
    repo.saveCustomer({ id: 'cus_1', name: 'Alice', email: 'alice@example.com' });
    repo.savePayment({ id: 'pay_1', amount: 1000, status: 'pending' });
    repo.clear();
    expect(repo.findCustomerById('cus_1')).toBeNull();
    expect(repo.findPaymentById('pay_1')).toBeNull();
  });
});
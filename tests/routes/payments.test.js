const request = require('supertest');

const mockService = {
  createPayment: jest.fn(),
  capture: jest.fn(),
  fail: jest.fn(),
  getPayment: jest.fn(),
  getPaymentsForCustomer: jest.fn(),
  getCustomer: jest.fn()
};

jest.mock('../../src/services/paymentService', () => ({
  PaymentService: jest.fn().mockImplementation(() => mockService)
}));

const app = require('../../src/app');

beforeEach(() => {
  jest.clearAllMocks();
});

describe('POST /payments', () => {
  test('returns 201 and payment with status pending on valid input', async () => {
    mockService.createPayment.mockResolvedValue({ id: 'pay_1', status: 'pending', amount: 1000, currency: 'usd' });
    const res = await request(app).post('/payments').send({ customerId: 'cus_1', amount: 1000, currency: 'usd' });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('pending');
  });

  test('returns 400 when amount is missing', async () => {
    const res = await request(app).post('/payments').send({ customerId: 'cus_1', currency: 'usd' });
    expect(res.status).toBe(400);
  });

  test('returns 400 when currency is missing', async () => {
    const res = await request(app).post('/payments').send({ customerId: 'cus_1', amount: 1000 });
    expect(res.status).toBe(400);
  });

  test('returns 400 when customerId is missing', async () => {
    const res = await request(app).post('/payments').send({ amount: 1000, currency: 'usd' });
    expect(res.status).toBe(400);
  });

  test('returns 500 when service throws unexpectedly', async () => {
    mockService.createPayment.mockRejectedValue(new Error('Unexpected error'));
    const res = await request(app).post('/payments').send({ customerId: 'cus_1', amount: 1000, currency: 'usd' });
    expect(res.status).toBe(500);
    expect(res.body.error).toBe('Something went wrong');
  });
});

describe('POST /payments/:id/capture', () => {
  test('returns 200 and updated payment when capture succeeds', async () => {
    mockService.capture.mockResolvedValue({ id: 'pay_1', status: 'succeeded' });
    const res = await request(app).post('/payments/pay_1/capture');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('succeeded');
  });

  test('returns 404 when payment id is unknown', async () => {
    mockService.capture.mockRejectedValue(new Error('Payment not found'));
    const res = await request(app).post('/payments/unknown/capture');
    expect(res.status).toBe(404);
  });

  test('returns 409 when payment cannot be captured', async () => {
    mockService.capture.mockRejectedValue(new Error('Cannot capture'));
    const res = await request(app).post('/payments/pay_1/capture');
    expect(res.status).toBe(409);
  });
});

describe('GET /payments', () => {
  test('returns 200 and a list of payments', async () => {
    mockService.getPaymentsForCustomer.mockResolvedValue([]);
    const res = await request(app).get('/payments');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('returns 500 when service throws unexpectedly', async () => {
    mockService.getPaymentsForCustomer.mockRejectedValue(new Error('Unexpected'));
    const res = await request(app).get('/payments');
    expect(res.status).toBe(500);
    expect(res.body.error).toBe('Something went wrong');
  });
});

describe('GET /payments/:id', () => {
  test('returns 404 when payment id is unknown', async () => {
    mockService.getPayment.mockResolvedValue(null);
    const res = await request(app).get('/payments/unknown');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Payment not found');
  });
});

test('amount of 1 (minimum) returns 201', async () => {
  mockService.createPayment.mockResolvedValue({ id: 'pay_1', status: 'pending', amount: 1, currency: 'usd' });
  const res = await request(app).post('/payments').send({ customerId: 'cus_1', amount: 1, currency: 'usd' });
  expect(res.status).toBe(201);
});

test('amount of 0 returns 400', async () => {
  mockService.createPayment.mockRejectedValue(new Error('Invalid amount'));
  const res = await request(app).post('/payments').send({ customerId: 'cus_1', amount: 0, currency: 'usd' });
  expect(res.status).toBe(400);
});

test('amount of -1 returns 400', async () => {
  mockService.createPayment.mockRejectedValue(new Error('Invalid amount'));
  const res = await request(app).post('/payments').send({ customerId: 'cus_1', amount: -1, currency: 'usd' });
  expect(res.status).toBe(400);
});

test('decimal amount 9.99 returns 400', async () => {
  mockService.createPayment.mockRejectedValue(new Error('Invalid amount'));
  const res = await request(app).post('/payments').send({ customerId: 'cus_1', amount: 9.99, currency: 'usd' });
  expect(res.status).toBe(400);
});

test('no body at all returns 400', async () => {
  const res = await request(app).post('/payments').send({});
  expect(res.status).toBe(400);
});

test('amount null returns 400', async () => {
  const res = await request(app).post('/payments').send({ customerId: 'cus_1', amount: null, currency: 'usd' });
  expect(res.status).toBe(400);
});

test('currency empty string returns 400', async () => {
  const res = await request(app).post('/payments').send({ customerId: 'cus_1', amount: 1000, currency: '' });
  expect(res.status).toBe(400);
});

test('service throws after validation passes returns 500', async () => {
  mockService.createPayment.mockRejectedValue(new Error('Unexpected'));
  const res = await request(app).post('/payments').send({ customerId: 'cus_1', amount: 1000, currency: 'usd' });
  expect(res.status).toBe(500);
  expect(res.body.error).toBe('Something went wrong');
});
const request = require('supertest');

const mockService = {
    refund: jest.fn(),
    getRefund: jest.fn(),
    getCustomer: jest.fn(),
    getPaymentsForCustomer: jest.fn()
};

jest.mock('../../src/services/paymentService', () => ({
    PaymentService: jest.fn().mockImplementation(() => mockService)
}));

const app = require('../../src/app');

beforeEach(() => {
    jest.clearAllMocks();
});

describe('POST /refunds', () => {
    test('returns 201 and refund object on valid input', async () => {
        mockService.refund.mockResolvedValue({ id: 'ref_1', paymentId: 'pay_1', amount: 500, status: 'succeeded' });
        const res = await request(app).post('/refunds').send({ paymentId: 'pay_1', amount: 500 });
        expect(res.status).toBe(201);
        expect(res.body.id).toBe('ref_1');
    });

    test('returns 400 when paymentId is missing', async () => {
        const res = await request(app).post('/refunds').send({ amount: 500 });
        expect(res.status).toBe(400);
    });

    test('returns 400 when amount is missing', async () => {
        const res = await request(app).post('/refunds').send({ paymentId: 'pay_1' });
        expect(res.status).toBe(400);
    });

    test('returns 422 when refund amount exceeds payment amount', async () => {
        mockService.refund.mockRejectedValue(new Error('Refund exceeds payment amount'));
        const res = await request(app).post('/refunds').send({ paymentId: 'pay_1', amount: 9999 });
        expect(res.status).toBe(422);
    });
});

describe('GET /refunds/:id', () => {
    test('returns 404 when refund id is unknown', async () => {
        mockService.getRefund.mockResolvedValue(null);
        const res = await request(app).get('/refunds/unknown');
        expect(res.status).toBe(404);
        expect(res.body.error).toBe('Refund not found');
    });
});

test('refund amount equal to payment amount returns 201', async () => {
    mockService.refund.mockResolvedValue({ id: 'ref_1', paymentId: 'pay_1', amount: 1000, status: 'succeeded' });
    const res = await request(app).post('/refunds').send({ paymentId: 'pay_1', amount: 1000 });
    expect(res.status).toBe(201);
});

test('refund amount one penny over payment amount returns 422', async () => {
    mockService.refund.mockRejectedValue(new Error('Refund exceeds payment amount'));
    const res = await request(app).post('/refunds').send({ paymentId: 'pay_1', amount: 1001 });
    expect(res.status).toBe(422);
});

test('service throws returns 500 with generic message', async () => {
    mockService.refund.mockRejectedValue(new Error('Unexpected'));
    const res = await request(app).post('/refunds').send({ paymentId: 'pay_1', amount: 500 });
    expect(res.status).toBe(500);
    expect(res.body.error).toBe('Something went wrong');
});
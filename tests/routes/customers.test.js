const request = require('supertest');
const express = require('express');

const mockService = {
    createCustomer: jest.fn(),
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

describe('POST /customers', () => {
    test('returns 201 and new customer on valid input', async () => {
        mockService.createCustomer.mockResolvedValue({ id: 'cus_1', name: 'Alice', email: 'alice@example.com' });
        const res = await request(app).post('/customers').send({ name: 'Alice', email: 'alice@example.com' });
        expect(res.status).toBe(201);
        expect(res.body.name).toBe('Alice');
    });

    test('returns 400 when name is missing', async () => {
        const res = await request(app).post('/customers').send({ email: 'alice@example.com' });
        expect(res.status).toBe(400);
    });

    test('returns 400 when email is missing', async () => {
        const res = await request(app).post('/customers').send({ name: 'Alice' });
        expect(res.status).toBe(400);
    });

    test('service.createCustomer is NOT called when input is invalid', async () => {
        await request(app).post('/customers').send({ name: 'Alice' });
        expect(mockService.createCustomer).not.toHaveBeenCalled();
    });
});

describe('GET /customers/:id', () => {
    test('returns 404 when customer id is unknown', async () => {
        mockService.getCustomer.mockResolvedValue(null);
        const res = await request(app).get('/customers/unknown');
        expect(res.status).toBe(404);
        expect(res.body.error).toBe('Customer not found');
    });
});

describe('GET /customers/:id/payments', () => {
    test('returns 404 when customer id is unknown', async () => {
        mockService.getCustomer.mockResolvedValue(null);
        const res = await request(app).get('/customers/unknown/payments');
        expect(res.status).toBe(404);
        expect(res.body.error).toBe('Customer not found');
    });
});

test('name of 1 character returns 201', async () => {
    mockService.createCustomer.mockResolvedValue({ id: 'cus_1', name: 'A', email: 'a@example.com' });
    const res = await request(app).post('/customers').send({ name: 'A', email: 'a@example.com' });
    expect(res.status).toBe(201);
});

test('name of 100 characters returns 201', async () => {
    const longName = 'A'.repeat(100);
    mockService.createCustomer.mockResolvedValue({ id: 'cus_1', name: longName, email: 'a@example.com' });
    const res = await request(app).post('/customers').send({ name: longName, email: 'a@example.com' });
    expect(res.status).toBe(201);
});

test('name of 101 characters returns 400', async () => {
    mockService.createCustomer.mockRejectedValue(new Error('Name is too long'));
    const res = await request(app).post('/customers').send({ name: 'A'.repeat(101), email: 'a@example.com' });
    expect(res.status).toBe(400);
});

test('email with no @ returns 400', async () => {
    mockService.createCustomer.mockRejectedValue(new Error('Invalid email'));
    const res = await request(app).post('/customers').send({ name: 'Alice', email: 'aliceexample.com' });
    expect(res.status).toBe(400);
});

test('same email twice returns 409', async () => {
    mockService.createCustomer.mockRejectedValue(new Error('Email already exists'));
    const res = await request(app).post('/customers').send({ name: 'Alice', email: 'alice@example.com' });
    expect(res.status).toBe(409);
});
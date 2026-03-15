const { PaymentService } = require('../../src/services/paymentService');
const FakePaymentRepo = require('../../src/repos/fakePaymentRepo');

describe('PaymentService', () => {
    let service;
    let repo;

    beforeEach(() => {
        repo = new FakePaymentRepo();
        service = new PaymentService(repo);
    });

    // createCustomer
    test('createCustomer returns a customer with correct name and email', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        expect(customer.name).toBe('Alice');
        expect(customer.email).toBe('alice@example.com');
    });

    test('createCustomer generates a unique id prefixed with cus_', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        expect(customer.id).toMatch(/^cus_/);
    });

    test('createCustomer throws Name is required when name is empty', async () => {
        await expect(service.createCustomer('', 'alice@example.com')).rejects.toThrow('Name is required');
    });

    test('createCustomer throws Invalid email when email has no @', async () => {
        await expect(service.createCustomer('Alice', 'aliceexample.com')).rejects.toThrow('Invalid email');
    });

    test('createCustomer throws Email already exists when email is registered twice', async () => {
        await service.createCustomer('Alice', 'alice@example.com');
        await expect(service.createCustomer('Bob', 'alice@example.com')).rejects.toThrow('Email already exists');
    });

    // createPayment
    test('createPayment returns a payment with status pending', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        const payment = await service.createPayment(customer.id, 1000, 'usd');
        expect(payment.status).toBe('pending');
    });

    test('createPayment generates a unique id prefixed with pay_', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        const payment = await service.createPayment(customer.id, 1000, 'usd');
        expect(payment.id).toMatch(/^pay_/);
    });

    test('createPayment throws Customer not found when customerId is unknown', async () => {
        await expect(service.createPayment('unknown', 1000, 'usd')).rejects.toThrow('Customer not found');
    });

    test('createPayment throws Invalid amount when amount is 0', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        await expect(service.createPayment(customer.id, 0, 'usd')).rejects.toThrow('Invalid amount');
    });

    test('createPayment throws Invalid amount when amount is negative', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        await expect(service.createPayment(customer.id, -1, 'usd')).rejects.toThrow('Invalid amount');
    });

    test('createPayment throws Invalid amount when amount is decimal', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        await expect(service.createPayment(customer.id, 9.99, 'usd')).rejects.toThrow('Invalid amount');
    });

    test('createPayment throws Invalid currency when currency is not 3 characters', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        await expect(service.createPayment(customer.id, 1000, 'us')).rejects.toThrow('Invalid currency');
    });

    // capture
    test('capture changes payment status from pending to succeeded', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        const payment = await service.createPayment(customer.id, 1000, 'usd');
        const result = await service.capture(payment.id);
        expect(result.status).toBe('succeeded');
    });

    test('capture throws Payment not found when id is unknown', async () => {
        await expect(service.capture('unknown')).rejects.toThrow('Payment not found');
    });

    test('capture throws Cannot capture when payment is already succeeded', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        const payment = await service.createPayment(customer.id, 1000, 'usd');
        await service.capture(payment.id);
        await expect(service.capture(payment.id)).rejects.toThrow('Cannot capture');
    });

    test('capture throws Cannot capture when payment is failed', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        const payment = await service.createPayment(customer.id, 1000, 'usd');
        await service.fail(payment.id);
        await expect(service.capture(payment.id)).rejects.toThrow('Cannot capture');
    });

    // fail
    test('fail changes payment status from pending to failed', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        const payment = await service.createPayment(customer.id, 1000, 'usd');
        const result = await service.fail(payment.id);
        expect(result.status).toBe('failed');
    });

    // refund
    test('refund throws Payment not found when paymentId is unknown', async () => {
        await expect(service.refund('unknown', 500)).rejects.toThrow('Payment not found');
    });

    test('refund succeeds when refund amount equals exactly the payment amount', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        const payment = await service.createPayment(customer.id, 1000, 'usd');
        await service.capture(payment.id);
        const refund = await service.refund(payment.id, 1000);
        expect(refund.amount).toBe(1000);
    });

    test('refund throws Refund exceeds payment amount when refund is greater than payment', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        const payment = await service.createPayment(customer.id, 1000, 'usd');
        await service.capture(payment.id);
        await expect(service.refund(payment.id, 1001)).rejects.toThrow('Refund exceeds payment amount');
    });

    test('refund throws Cannot refund when payment status is pending', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        const payment = await service.createPayment(customer.id, 1000, 'usd');
        await expect(service.refund(payment.id, 500)).rejects.toThrow('Cannot refund');
    });

    test('refund throws Cannot refund when payment status is failed', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        const payment = await service.createPayment(customer.id, 1000, 'usd');
        await service.fail(payment.id);
        await expect(service.refund(payment.id, 500)).rejects.toThrow('Cannot refund');
    });

    // Stub test
    test('capture sets status to succeeded using a stub', async () => {
        const stubRepo = {
            findPaymentById: jest.fn().mockResolvedValue({ id: 'pay_1', amount: 1000, status: 'pending' }),
            savePayment: jest.fn().mockImplementation(p => Promise.resolve(p))
        };
        const stubService = new PaymentService(stubRepo);
        const result = await stubService.capture('pay_1');
        expect(result.status).toBe('succeeded');
    });

    // Spy test
    test('fail calls logger.warn with the payment id', async () => {
        const customer = await service.createCustomer('Alice', 'alice@example.com');
        const payment = await service.createPayment(customer.id, 1000, 'usd');
        const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => { });
        await service.fail(payment.id);
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining(payment.id));
        warnSpy.mockRestore();
    });

});
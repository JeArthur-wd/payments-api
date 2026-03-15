const { validateAmount, validateCurrency, validateEmail, generateId } = require('../utils/validators');

const STATUS = {
    PENDING: 'pending',
    SUCCEEDED: 'succeeded',
    FAILED: 'failed'
};

class PaymentService {
    constructor(repo) {
        this.repo = repo;
    }

    async createCustomer(name, email) {
        if (!name || name.trim().length === 0) throw new Error('Name is required');
        if (name.trim().length > 100) throw new Error('Name is too long');
        if (!validateEmail(email)) throw new Error('Invalid email');
        if (this.repo.findCustomerByEmail(email)) throw new Error('Email already exists');

        const customer = { id: generateId('cus'), name, email };
        return this.repo.saveCustomer(customer);
    }

    async createPayment(customerId, amount, currency) {
        if (!this.repo.findCustomerById(customerId)) throw new Error('Customer not found');
        if (!validateAmount(amount)) throw new Error('Invalid amount');
        if (!validateCurrency(currency)) throw new Error('Invalid currency');

        const payment = {
            id: generateId('pay'),
            customerId,
            amount,
            currency,
            status: STATUS.PENDING
        };
        return this.repo.savePayment(payment);
    }

    async capture(paymentId) {
        const payment = await this.repo.findPaymentById(paymentId); if (!payment) throw new Error('Payment not found');
        if (payment.status !== STATUS.PENDING) throw new Error('Cannot capture');

        const updated = { ...payment, status: STATUS.SUCCEEDED };
        return this.repo.savePayment(updated);
    }

    async fail(paymentId) {
        const payment = this.repo.findPaymentById(paymentId);
        if (!payment) throw new Error('Payment not found');
        if (payment.status !== STATUS.PENDING) throw new Error('Cannot fail');

        console.warn(`Payment failed: ${paymentId}`);
        const updated = { ...payment, status: STATUS.FAILED };
        return this.repo.savePayment(updated);
    }

    async refund(paymentId, amount) {
        const payment = this.repo.findPaymentById(paymentId);
        if (!payment) throw new Error('Payment not found');
        if (payment.status !== STATUS.SUCCEEDED) throw new Error('Cannot refund');
        if (!validateAmount(amount)) throw new Error('Invalid amount');

        const existingRefunds = this.repo.findRefundsByPayment(paymentId);
        const totalRefunded = existingRefunds.reduce((sum, r) => sum + r.amount, 0);
        if (totalRefunded + amount > payment.amount) throw new Error('Refund exceeds payment amount');

        const refund = {
            id: generateId('ref'),
            paymentId,
            amount,
            status: STATUS.SUCCEEDED
        };
        return this.repo.saveRefund(refund);
    }

    async getPayment(id) {
        return this.repo.findPaymentById(id);
    }

    async getCustomer(id) {
        return this.repo.findCustomerById(id);
    }

    async getPaymentsForCustomer(customerId) {
        return this.repo.findPaymentsByCustomer(customerId);
    }
    async getRefund(id) {
        return this.repo.findRefundById(id);
    }
}

module.exports = { PaymentService, STATUS };
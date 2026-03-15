class FakePaymentRepo {
    constructor() {
        this.customers = new Map();
        this.payments = new Map();
        this.refunds = new Map();
    }

    saveCustomer(customer) {
        this.customers.set(customer.id, customer);
        return customer;
    }

    findCustomerById(id) {
        return this.customers.get(id) || null;
    }

    findCustomerByEmail(email) {
        for (const customer of this.customers.values()) {
            if (customer.email === email) return customer;
        }
        return null;
    }

    savePayment(payment) {
        this.payments.set(payment.id, payment);
        return payment;
    }

    findPaymentById(id) {
        return this.payments.get(id) || null;
    }

    findPaymentsByCustomer(customerId) {
        return [...this.payments.values()].filter(p => p.customerId === customerId);
    }

    saveRefund(refund) {
        this.refunds.set(refund.id, refund);
        return refund;
    }

    findRefundsByPayment(paymentId) {
        return [...this.refunds.values()].filter(r => r.paymentId === paymentId);
    }

    findRefundById(id) {
        return this.refunds.get(id) || null;
    }
    clear() {
        this.customers.clear();
        this.payments.clear();
        this.refunds.clear();
    }
}

module.exports = FakePaymentRepo;
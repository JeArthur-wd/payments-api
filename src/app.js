const express = require('express');
const app = express();
app.use(express.json());

const { PaymentService } = require('./services/paymentService');
const FakePaymentRepo = require('./repos/fakePaymentRepo');

const repo = new FakePaymentRepo();
const service = new PaymentService(repo);

const customersRouter = require('./routes/customers')(service);
const paymentsRouter = require('./routes/payments')(service);
const refundsRouter = require('./routes/refunds')(service);

app.use('/customers', customersRouter);
app.use('/payments', paymentsRouter);
app.use('/refunds', refundsRouter);

module.exports = app;
const express = require('express');

module.exports = (service) => {
  const router = express.Router();

  router.get('/', async (req, res) => {
    try {
      const payments = await service.getPaymentsForCustomer(req.query.customerId || '');
      return res.status(200).json(payments);
    } catch (err) {
      return res.status(500).json({ error: 'Something went wrong' });
    }
  });

  router.post('/', async (req, res) => {
    const { customerId, amount, currency } = req.body;
    if (!customerId) return res.status(400).json({ error: 'customerId is required' });
    if (amount === undefined || amount === null) return res.status(400).json({ error: 'amount is required' });
    if (!currency) return res.status(400).json({ error: 'currency is required' });
    try {
      const payment = await service.createPayment(customerId, amount, currency);
      return res.status(201).json(payment);
    } catch (err) {
      if (err.message === 'Customer not found') return res.status(404).json({ error: err.message });
      if (err.message === 'Invalid amount') return res.status(400).json({ error: err.message });
      if (err.message === 'Invalid currency') return res.status(400).json({ error: err.message });
      return res.status(500).json({ error: 'Something went wrong' });
    }
  });

  router.get('/:id', async (req, res) => {
    const payment = await service.getPayment(req.params.id);
    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    return res.status(200).json(payment);
  });

  router.post('/:id/capture', async (req, res) => {
    try {
      const payment = await service.capture(req.params.id);
      return res.status(200).json(payment);
    } catch (err) {
      if (err.message === 'Payment not found') return res.status(404).json({ error: err.message });
      if (err.message === 'Cannot capture') return res.status(409).json({ error: err.message });
      return res.status(500).json({ error: 'Something went wrong' });
    }
  });

  router.post('/:id/fail', async (req, res) => {
    try {
      const payment = await service.fail(req.params.id);
      return res.status(200).json(payment);
    } catch (err) {
      if (err.message === 'Payment not found') return res.status(404).json({ error: err.message });
      return res.status(500).json({ error: 'Something went wrong' });
    }
  });

  return router;
};
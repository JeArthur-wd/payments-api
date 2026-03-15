const express = require('express');

module.exports = (service) => {
  const router = express.Router();

  router.post('/', async (req, res) => {
    const { paymentId, amount } = req.body;
    if (!paymentId) return res.status(400).json({ error: 'paymentId is required' });
    if (amount === undefined || amount === null) return res.status(400).json({ error: 'amount is required' });
    try {
      const refund = await service.refund(paymentId, amount);
      return res.status(201).json(refund);
    } catch (err) {
      if (err.message === 'Payment not found') return res.status(404).json({ error: err.message });
      if (err.message === 'Refund exceeds payment amount') return res.status(422).json({ error: err.message });
      if (err.message === 'Cannot refund') return res.status(400).json({ error: err.message });
      return res.status(500).json({ error: 'Something went wrong' });
    }
  });

  router.get('/:id', async (req, res) => {
    const refund = await service.getRefund(req.params.id);
    if (!refund) return res.status(404).json({ error: 'Refund not found' });
    return res.status(200).json(refund);
  });

  return router;
};
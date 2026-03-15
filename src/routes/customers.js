const express = require('express');

module.exports = (service) => {
  const router = express.Router();

  router.post('/', async (req, res) => {
    const { name, email } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });
    if (!email) return res.status(400).json({ error: 'Email is required' });
    try {
      const customer = await service.createCustomer(name, email);
      return res.status(201).json(customer);
    } catch (err) {
      if (err.message === 'Email already exists') return res.status(409).json({ error: err.message });
      if (err.message === 'Invalid email') return res.status(400).json({ error: err.message });
      if (err.message === 'Name is too long') return res.status(400).json({ error: err.message });
      return res.status(500).json({ error: 'Something went wrong' });
    }
  });

  router.get('/:id', async (req, res) => {
    const customer = await service.getCustomer(req.params.id);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    return res.status(200).json(customer);
  });

  router.get('/:id/payments', async (req, res) => {
    const customer = await service.getCustomer(req.params.id);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    const payments = await service.getPaymentsForCustomer(req.params.id);
    return res.status(200).json(payments);
  });

  return router;
};
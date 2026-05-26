const { Rating, Store } = require('../models');
const { validationResult } = require('express-validator');

exports.submitRating = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { storeId, rating } = req.body;
    const userId = req.user.id;

    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const existing = await Rating.findOne({ where: { userId, storeId } });
    if (existing) {
      return res.status(409).json({ message: 'You have already rated this store. Use PUT to update.' });
    }

    const newRating = await Rating.create({ userId, storeId, rating });
    res.status(201).json({ message: 'Rating submitted', rating: newRating });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.updateRating = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { storeId, rating } = req.body;
    const userId = req.user.id;

    const existing = await Rating.findOne({ where: { userId, storeId } });
    if (!existing) {
      return res.status(404).json({ message: 'Rating not found. Use POST to create.' });
    }

    await existing.update({ rating });
    res.json({ message: 'Rating updated', rating: existing });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

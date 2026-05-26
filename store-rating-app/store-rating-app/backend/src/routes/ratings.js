const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const ratingController = require('../controllers/ratingController');
const { authenticate, authorize } = require('../middleware/auth');

const ratingValidation = [
  body('storeId').isUUID().withMessage('Valid store ID required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
];

router.post('/', authenticate, authorize('user'), ratingValidation, ratingController.submitRating);
router.put('/', authenticate, authorize('user'), ratingValidation, ratingController.updateRating);

module.exports = router;

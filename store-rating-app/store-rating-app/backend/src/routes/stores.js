const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const storeController = require('../controllers/storeController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/owner/dashboard', authenticate, authorize('store_owner'), storeController.getStoreOwnerDashboard);

router.get('/', authenticate, storeController.getAllStores);

router.post('/', authenticate, authorize('admin'), [
  body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be 20-60 characters'),
  body('email').isEmail().withMessage('Valid email required'),
  body('address').isLength({ max: 400 }).withMessage('Address max 400 characters'),
], storeController.createStore);

module.exports = router;

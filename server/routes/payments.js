const express = require('express');
const { body, validationResult } = require('express-validator');
const Transaction = require('../models/Transaction');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/payments/deposit
// @desc    Create a deposit transaction (Mock)
// @access  Private
router.post('/deposit', authenticate, [
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('description').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, description } = req.body;

    // Mock payment processing - in production, integrate with Stripe/PayPal
    const transaction = new Transaction({
      user: req.user._id,
      type: 'deposit',
      amount,
      description: description || 'Deposit',
      status: 'completed' // Mock: always succeeds
    });

    await transaction.save();
    await transaction.populate('user', 'name email');

    res.status(201).json({
      message: 'Deposit successful (Mock)',
      transaction
    });
  } catch (error) {
    console.error('Deposit error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/payments/withdraw
// @desc    Create a withdraw transaction (Mock)
// @access  Private
router.post('/withdraw', authenticate, [
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('description').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, description } = req.body;

    // Mock payment processing
    const transaction = new Transaction({
      user: req.user._id,
      type: 'withdraw',
      amount,
      description: description || 'Withdrawal',
      status: 'completed' // Mock: always succeeds
    });

    await transaction.save();
    await transaction.populate('user', 'name email');

    res.status(201).json({
      message: 'Withdrawal successful (Mock)',
      transaction
    });
  } catch (error) {
    console.error('Withdraw error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/payments/transfer
// @desc    Transfer money to another user (Mock)
// @access  Private
router.post('/transfer', authenticate, [
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('recipient').notEmpty().withMessage('Recipient is required'),
  body('description').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, recipient, description } = req.body;

    // Mock payment processing
    const transaction = new Transaction({
      user: req.user._id,
      type: 'transfer',
      amount,
      recipient,
      description: description || 'Transfer',
      status: 'completed' // Mock: always succeeds
    });

    await transaction.save();
    await transaction.populate('user recipient', 'name email');

    res.status(201).json({
      message: 'Transfer successful (Mock)',
      transaction
    });
  } catch (error) {
    console.error('Transfer error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/payments/transactions
// @desc    Get all transactions for current user
// @access  Private
router.get('/transactions', authenticate, async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id })
      .populate('user recipient', 'name email')
      .sort({ createdAt: -1 });

    res.json(transactions);
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

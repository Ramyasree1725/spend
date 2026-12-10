const express = require('express');
const Feedback = require('../models/Feedback');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const items = await Feedback.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const item = await Feedback.create({
      userId: req.user._id,
      subject: req.body.subject,
      type: req.body.type || 'feedback',
      message: req.body.message,
    });
    res.status(201).json(item);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

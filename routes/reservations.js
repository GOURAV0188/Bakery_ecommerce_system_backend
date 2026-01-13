const express = require('express');
const router = express.Router();
const Reservation = require('../models/Reservation');
const { auth } = require('../middleware/auth');

router.post('/', auth, async (req, res) => {
  try {
    const { date, time, guests, specialNotes } = req.body;
    const reservation = new Reservation({
      customer: req.user._id,
      date,
      time,
      guests,
      specialNotes
    });
    await reservation.save();
    res.status(201).json(reservation);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.get('/my-reservations', auth, async (req, res) => {
  try {
    const reservations = await Reservation.find({ customer: req.user._id })
      .sort({ date: 1 });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Admin view all reservations
router.get('/', auth, async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate('customer', 'name email')
      .sort({ date: 1 });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.put('/:id/status', auth, async (req, res) => {
  try {
    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    ).populate('customer', 'name email');
    res.json(reservation);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;

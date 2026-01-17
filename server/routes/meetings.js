const express = require('express');
const { body, validationResult } = require('express-validator');
const Meeting = require('../models/Meeting');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/meetings
// @desc    Create a new meeting
// @access  Private
router.post('/', authenticate, [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('attendee').notEmpty().withMessage('Attendee is required'),
  body('startTime').isISO8601().withMessage('Valid start time is required'),
  body('endTime').isISO8601().withMessage('Valid end time is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, attendee, startTime, endTime } = req.body;

    // Check for conflicts
    const conflicts = await Meeting.find({
      $or: [
        { organizer: req.user._id },
        { attendee: attendee }
      ],
      status: { $in: ['pending', 'accepted'] },
      $or: [
        {
          startTime: { $lte: new Date(startTime) },
          endTime: { $gte: new Date(startTime) }
        },
        {
          startTime: { $lte: new Date(endTime) },
          endTime: { $gte: new Date(endTime) }
        },
        {
          startTime: { $gte: new Date(startTime) },
          endTime: { $lte: new Date(endTime) }
        }
      ]
    });

    if (conflicts.length > 0) {
      return res.status(400).json({ message: 'Meeting time conflict detected' });
    }

    const meeting = new Meeting({
      title,
      description: description || '',
      organizer: req.user._id,
      attendee,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      meetingLink: `https://nexus-video-call/${Date.now()}`
    });

    await meeting.save();
    await meeting.populate('organizer attendee', 'name email role');

    res.status(201).json({
      message: 'Meeting created successfully',
      meeting
    });
  } catch (error) {
    console.error('Create meeting error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/meetings
// @desc    Get all meetings for current user
// @access  Private
router.get('/', authenticate, async (req, res) => {
  try {
    const meetings = await Meeting.find({
      $or: [
        { organizer: req.user._id },
        { attendee: req.user._id }
      ]
    })
    .populate('organizer attendee', 'name email role')
    .sort({ startTime: -1 });

    res.json(meetings);
  } catch (error) {
    console.error('Get meetings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/meetings/:id/accept
// @desc    Accept a meeting
// @access  Private
router.put('/:id/accept', authenticate, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    if (meeting.attendee.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to accept this meeting' });
    }

    meeting.status = 'accepted';
    await meeting.save();
    await meeting.populate('organizer attendee', 'name email role');

    res.json({
      message: 'Meeting accepted',
      meeting
    });
  } catch (error) {
    console.error('Accept meeting error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/meetings/:id/reject
// @desc    Reject a meeting
// @access  Private
router.put('/:id/reject', authenticate, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    if (meeting.attendee.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to reject this meeting' });
    }

    meeting.status = 'rejected';
    await meeting.save();
    await meeting.populate('organizer attendee', 'name email role');

    res.json({
      message: 'Meeting rejected',
      meeting
    });
  } catch (error) {
    console.error('Reject meeting error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/meetings/:id
// @desc    Cancel a meeting
// @access  Private
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    if (meeting.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this meeting' });
    }

    meeting.status = 'cancelled';
    await meeting.save();

    res.json({ message: 'Meeting cancelled' });
  } catch (error) {
    console.error('Cancel meeting error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const Mentor = require('../models/Mentor');
const Student = require('../models/Student');

router.post('/create', async (req, res) => {
  try {
    const mentor = new Mentor(req.body);
    await mentor.save();
    res.status(201).json(mentor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/assign-students/:mentorId', async (req, res) => {
  try {
    const mentor = await Mentor.findById(req.params.mentorId);
    const students = await Student.find({ _id: { $in: req.body.studentIds }, mentor: null });

    students.forEach(async (student) => {
      student.mentor = mentor._id;
      await student.save();
    });

    mentor.students.push(...req.body.studentIds);
    await mentor.save();

    res.status(200).json({ message: 'Students assigned successfully', mentor });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:mentorId/students', async (req, res) => {
  try {
    const mentor = await Mentor.findById(req.params.mentorId).populate('students');
    res.json(mentor.students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

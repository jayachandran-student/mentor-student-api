const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Mentor = require('../models/Mentor');

router.post('/create', async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    res.status(201).json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/unassigned', async (req, res) => {
  try {
    const students = await Student.find({ mentor: null });
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/assign-mentor/:studentId', async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId);
    if (student.mentor) student.previousMentor = student.mentor;
    student.mentor = req.body.mentorId;
    await student.save();

    
    const mentor = await Mentor.findById(req.body.mentorId);
    if (!mentor.students.includes(student._id)) {
      mentor.students.push(student._id);
      await mentor.save();
    }

    res.json({ message: 'Mentor assigned/changed successfully', student });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:studentId/previous-mentor', async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId).populate('previousMentor');
    res.json(student.previousMentor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

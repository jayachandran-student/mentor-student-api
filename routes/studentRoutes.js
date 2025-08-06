const express = require("express");
const Student = require("../models/Student");
const Mentor = require("../models/Mentor");

const router = express.Router();

router.post("/create", async (req, res) => {
  const student = await Student.create(req.body);
  res.json(student);
});

router.put("/:studentId/assign", async (req, res) => {
  const { studentId } = req.params;
  const { mentorId } = req.body;

  const student = await Student.findById(studentId);
  if (!student) return res.status(404).json({ message: "Student not found" });

  if (student.mentor && student.mentor.toString() !== mentorId) {
    student.previousMentors.push(student.mentor);
  }

  student.mentor = mentorId;
  await student.save();

  const mentor = await Mentor.findById(mentorId);
  if (!mentor.students.includes(studentId)) {
    mentor.students.push(studentId);
    await mentor.save();
  }

  res.json({ message: "Mentor assigned", student });
});

router.get("/:studentId/previous-mentors", async (req, res) => {
  const student = await Student.findById(req.params.studentId).populate("previousMentors");
  if (!student) return res.status(404).json({ message: "Student not found" });
  res.json(student.previousMentors);
});

module.exports = router;

const express = require("express");
const Mentor = require("../models/Mentor");
const Student = require("../models/Student");

const router = express.Router();

router.post("/create", async (req, res) => {
  const mentor = await Mentor.create(req.body);
  res.json(mentor);
});

router.put("/:mentorId/assign", async (req, res) => {
  const { mentorId } = req.params;
  const { studentIds } = req.body;

  const mentor = await Mentor.findById(mentorId);
  if (!mentor) return res.status(404).json({ message: "Mentor not found" });

  mentor.students.push(...studentIds);
  await mentor.save();

  for (const studentId of studentIds) {
    const student = await Student.findById(studentId);
    if (student.mentor && student.mentor.toString() !== mentorId) {
      student.previousMentors.push(student.mentor);
    }
    student.mentor = mentorId;
    await student.save();
  }

  res.json({ message: "Students assigned", mentor });
});

router.get("/:mentorId/students", async (req, res) => {
  const mentor = await Mentor.findById(req.params.mentorId).populate("students");
  if (!mentor) return res.status(404).json({ message: "Mentor not found" });
  res.json(mentor.students);
});

module.exports = router;

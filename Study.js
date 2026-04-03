const mongoose = require('mongoose');

const StudySchema = new mongoose.Schema({
    studentName: { type: String, required: true },
    course: { type: String, required: true },
    marks: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Study', StudySchema, 'study');
const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    location: String,
    type: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Internship'],
      default: 'Full-time',
    },
    description: String,
    deadline: Date,
    isActive: { type: Boolean, default: true },
    skillsRequired: [String],
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);

const Application = require('../db/models/applicationModel');
const Job = require('../db/models/jobModel');

exports.applyToJob = async (req, res) => {
  try {
    const jobId = req.params.jobId;
    const { coverNote } = req.body;

    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Only students can apply to job' });
    }

    const existing = await Application.findOne({
      job: jobId,
      applicant: req.user.id,
    });
    if (existing) {
      return res.status(400).json({ error: 'You already applied to this job' });
    }

    const application = await Application.create({
      job: jobId,
      applicant: req.user.id,
      coverNote,
    });

    const populated = await application.populate(
      'job',
      'title company location'
    );
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      applicant: req.user.id,
    }).populate('job', 'title company location');
    res.status(200).json(applications);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getApplicationsByJob = async (req, res) => {
  try {
    const jobId = req.params.jobId;
    const { status } = req.query;

    if (req.user.role !== 'recruiter') {
      return res
        .status(403)
        .json({ error: 'Only recruiters can view applications' });
    }

    const job = await Job.findById(jobId);
    if (!job || !job.postedBy.equals(req.user.id)) {
      return res
        .status(403)
        .json({ error: 'You can only view applications for your own jobs' });
    }
    const filter = { job: jobId };
    if (status) filter.status = status;

    const applications = await Application.find(filter).populate(
      'applicant',
      'name email skills resume bio location github linkedin profileImage education experience'
    );
    const applicantCount = await Application.countDocuments({ job: jobId });
    res.status(200).json({applications, applicantCount});
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.updateApplicationStatus = async (req, res) => {
  try {
    const applicationId = req.params.id;
    const { status } = req.body;

    if (req.user.role !== 'recruiter') {
      return res
        .status(403)
        .json({ error: 'Only recruiters can update application status' });
    }
    const application =
      await Application.findById(applicationId).populate('job');
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    if (!application.job.postedBy.equals(req.user.id)) {
      return res
        .status(403)
        .json({ error: 'You can only update application for your own jobs' });
    }
    const updatedApplication = await Application.findByIdAndUpdate(
      applicationId,
      { status },
      { returnDocument: 'after' }
    );
    res.status(200).json(updatedApplication);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

import { useEffect, useState } from 'react';
import { Card, Button, Form, Tag, Spin, Empty, Popconfirm } from 'antd';
import { toast } from 'react-toastify';
import dayjs from 'dayjs';

import API from '../utils/axiosInstance';
import JobFormModal from '../components/JobFormModal';
import ApplicantsModal from '../components/ApplicantsModal';
import StudentProfileModal from '../components/StudentProfileModal';

import './RecruiterDashboard.css';

const typeColor = {
  'Full-time': 'blue',
  Internship: 'green',
  'Part-time': 'orange',
};

const RecruiterDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [postModalOpen, setPostModalOpen] = useState(false);
  const [posting, setPosting] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [form] = Form.useForm();

  const [applicantsModalOpen, setApplicantsModalOpen] = useState(false);
  const [applicants, setApplicants] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicantsLoading, setApplicantsLoading] = useState(false);

  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = () => {
    API.get('/jobs/my')
      .then(res => {
        setJobs(res.data);
      })
      .catch(err => {
        console.error(err);
        toast.error('Failed to load jobs');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handlePostJob = async values => {
    setPosting(true);

    try {
      const payload = {
        ...values,
        deadline: values.deadline.toISOString(),
        skillsRequired: values.skillsRequired
          ? values.skillsRequired
              .split(',')
              .map(skill => skill.trim())
              .filter(Boolean)
          : [],
      };

      if (editingJob) {
        const res = await API.patch(`/jobs/${editingJob._id}`, payload);

        setJobs(prev =>
          prev.map(job => (job._id === editingJob._id ? res.data : job))
        );

        toast.success('Job updated!');
      } else {
        await API.post('/jobs', payload);
        toast.success('Job posted successfully!');
        fetchJobs();
      }

      setPostModalOpen(false);
      setEditingJob(null);
      form.resetFields();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally {
      setPosting(false);
    }
  };

  const handleEditClick = job => {
    setEditingJob(job);

    form.setFieldsValue({
      title: job.title,
      company: job.company,
      location: job.location,
      type: job.type,
      description: job.description,
      skillsRequired: job.skillsRequired?.join(', '),
      deadline: dayjs(job.deadline),
    });

    setPostModalOpen(true);
  };

  const handleJobModalClose = () => {
    setPostModalOpen(false);
    setEditingJob(null);
    form.resetFields();
  };

  const handleDeleteJob = async jobId => {
    try {
      await API.delete(`/jobs/${jobId}`);

      setJobs(prev => prev.filter(job => job._id !== jobId));

      toast.success('Job deleted!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete job');
    }
  };

  const handleViewApplicants = async job => {
    setSelectedJob(job);
    setApplicantsModalOpen(true);
    setApplicantsLoading(true);

    try {
      const res = await API.get(`/applications/job/${job._id}`);

      setApplicants(res.data.applications);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load applicants');
    } finally {
      setApplicantsLoading(false);
    }
  };

  const handleStatusChange = async (applicationId, status) => {
    try {
      await API.patch(`/applications/${applicationId}/status`, { status });

      setApplicants(prev =>
        prev.map(application =>
          application._id === applicationId
            ? { ...application, status }
            : application
        )
      );

      toast.success('Status updated!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to update status');
    }
  };

  const handleViewStudent = student => {
    setSelectedStudent(student);
    setStudentModalOpen(true);
  };

  const handleApplicantsModalClose = () => {
    setApplicantsModalOpen(false);
    setSelectedJob(null);
    setApplicants([]);
  };

  const handleStudentModalClose = () => {
    setStudentModalOpen(false);
    setSelectedStudent(null);
  };

  if (loading) {
    return (
      <div className="recruiter-loading">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="recruiter-dashboard">
      <div className="recruiter-banner">
        <div>
          <h2>Recruiter Dashboard</h2>
          <p>
            {jobs.length} job{jobs.length !== 1 ? 's' : ''} posted by you
          </p>
        </div>

        <Button
          type="primary"
          size="large"
          onClick={() => setPostModalOpen(true)}
        >
          + Post a Job
        </Button>
      </div>

      {jobs.length === 0 ? (
        <div className="recruiter-empty">
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No jobs posted yet"
          >
            <Button type="primary" onClick={() => setPostModalOpen(true)}>
              Post Your First Job
            </Button>
          </Empty>
        </div>
      ) : (
        <div className="recruiter-jobs-grid">
          {jobs.map(job => (
            <Card key={job._id} className="recruiter-job-card">
              <h3>{job.title}</h3>

              <p className="recruiter-job-company">{job.company}</p>

              <p className="recruiter-job-location">
                {job.location || 'Location not specified'}
              </p>

              <Tag color={typeColor[job.type]}>{job.type}</Tag>

              <p className="job-card-deadline">
                Deadline:{' '}
                {job.deadline
                  ? new Date(job.deadline).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })
                  : 'Not specified'}
              </p>

              <div className="job-card-footer">
                <div className="recruiter-job-actions">
                  <Button
                    size="small"
                    onClick={() => handleViewApplicants(job)}
                  >
                    View Applicants
                  </Button>

                  <Button size="small" onClick={() => handleEditClick(job)}>
                    Edit
                  </Button>

                  <Popconfirm
                    title="Delete this job?"
                    description="This action cannot be undone."
                    onConfirm={() => handleDeleteJob(job._id)}
                    okText="Yes, Delete"
                    cancelText="Cancel"
                    okButtonProps={{ danger: true }}
                  >
                    <Button size="small" danger>
                      Delete
                    </Button>
                  </Popconfirm>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <JobFormModal
        open={postModalOpen}
        editingJob={editingJob}
        form={form}
        posting={posting}
        onSubmit={handlePostJob}
        onCancel={handleJobModalClose}
      />

      <ApplicantsModal
        open={applicantsModalOpen}
        selectedJob={selectedJob}
        applicants={applicants}
        loading={applicantsLoading}
        onCancel={handleApplicantsModalClose}
        onStatusChange={handleStatusChange}
        onViewStudent={handleViewStudent}
      />

      <StudentProfileModal
        open={studentModalOpen}
        student={selectedStudent}
        onCancel={handleStudentModalClose}
      />
    </div>
  );
};

export default RecruiterDashboard;

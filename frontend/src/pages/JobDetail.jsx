import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Tag, Button, Spin, Divider, Modal, Input } from 'antd';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import API from '../utils/axiosInstance';
import './JobDetail.css';

const { TextArea } = Input;

const typeColor = {
  'Full-time': 'blue',
  Internship: 'green',
  'Part-time': 'orange',
};

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    Promise.all([
      API.get(`/jobs/${id}`),
      API.get('/auth/me'),
    ])
      .then(([jobRes, profileRes]) => {
        setJob(jobRes.data);
        setProfile(profileRes.data.data);
      })
      .catch(err => {
        console.error(err);
        toast.error('Failed to load job details');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleApplyClick = () => {
    if (!profile?.resume) {
      toast.warning('Please upload your resume before applying.');
      return;
    }

    setModalOpen(true);
  };

  const handleApplySubmit = async () => {
    setApplying(true);

    try {
      await API.post(`/applications/apply/${id}`, {
        coverNote,
      });

      toast.success('Application submitted!');
      setModalOpen(false);
      setCoverNote('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setCoverNote('');
  };

  if (loading) {
    return (
      <div className="job-detail-loading">
        <Spin size="large" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="job-detail-not-found">
        <p>Job not found.</p>

        <Button onClick={() => navigate('/jobs')}>
          Back to Jobs
        </Button>
      </div>
    );
  }

  return (
    <div className="job-detail">
      <Button
        type="link"
        className="job-detail-back"
        onClick={() => navigate(-1)}
      >
        ← Back
      </Button>

      <div className="job-detail-card">
        <div className="job-detail-header">
          <div className="job-detail-title-section">
            <h2>{job.title}</h2>

            <p className="job-company">
              {job.company}
            </p>

            <p className="job-location">
              📍 {job.location || 'Location not specified'}
            </p>
          </div>

          {user?.role === 'student' && (
            <Button
              type="primary"
              size="large"
              onClick={handleApplyClick}
            >
              Apply Now
            </Button>
          )}
        </div>

        <div className="job-detail-tags">
          <Tag color={typeColor[job.type]}>
            {job.type}
          </Tag>

          <Tag>
            Deadline:{' '}
            {job.deadline
              ? new Date(job.deadline).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Not specified'}
          </Tag>
        </div>

        <Divider orientation="left">
          About the Role
        </Divider>

        <p className="job-description">
          {job.description || 'No description provided.'}
        </p>

        <Divider orientation="left">
          Skills Required
        </Divider>

        <div className="job-skills">
          {job.skillsRequired?.length > 0 ? (
            job.skillsRequired.map(skill => (
              <Tag key={skill}>{skill}</Tag>
            ))
          ) : (
            <p className="job-detail-empty-text">
              No specific skills listed.
            </p>
          )}
        </div>

        <Divider orientation="left">
          Posted By
        </Divider>

        <p className="job-posted-by">
          {job.postedBy?.name || 'Unknown recruiter'}
          {job.postedBy?.email && ` — ${job.postedBy.email}`}
        </p>
      </div>

      <Modal
        title={`Apply for ${job.title}`}
        open={modalOpen}
        onCancel={handleModalClose}
        onOk={handleApplySubmit}
        okText="Submit Application"
        confirmLoading={applying}
      >
        <p className="cover-note-label">
          Write a short cover note:
        </p>

        <TextArea
          rows={4}
          value={coverNote}
          onChange={e => setCoverNote(e.target.value)}
          placeholder="Why are you a good fit for this role?"
        />
      </Modal>
    </div>
  );
};

export default JobDetail;
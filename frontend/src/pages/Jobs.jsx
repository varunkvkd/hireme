import { useEffect, useState } from 'react';
import { Card, Tag, Button, Modal, Input, Spin, Empty, Select } from 'antd';
import {
  SearchOutlined,
  EnvironmentOutlined,
  FilterOutlined,
} from '@ant-design/icons';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import API from '../utils/axiosInstance';
import './Jobs.css';

const { TextArea } = Input;

const typeColor = {
  'Full-time': 'blue',
  Internship: 'green',
  'Part-time': 'orange',
};

const skillOptions = [
  'React',
  'JavaScript',
  'Node.js',
  'Express.js',
  'MongoDB',
  'TypeScript',
  'HTML',
  'CSS',
].map(skill => ({
  label: skill,
  value: skill,
}));

const Jobs = () => {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [jobType, setJobType] = useState(null);
  const [skills, setSkills] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [coverNote, setCoverNote] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    API.get('/auth/me')
      .then(res => {
        setProfile(res.data.data);
      })
      .catch(err => {
        console.error(err);
      });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchJobs();
    }, 400);

    return () => clearTimeout(timer);
  }, [search, jobType, skills]);

  const fetchJobs = async () => {
    setLoading(true);

    try {
      const params = {};

      if (search.trim()) {
        params.search = search.trim();
      }

      if (jobType) {
        params.type = jobType;
      }

      if (skills.length > 0) {
        params.skills = skills.join(',');
      }

      const res = await API.get('/jobs', { params });
      setJobs(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyClick = job => {
    if (!profile?.resume) {
      toast.warning('Please upload your resume before applying.');
      return;
    }

    setSelectedJob(job);
    setModalOpen(true);
  };

  const handleApplySubmit = async () => {
    if (!selectedJob) {
      return;
    }

    setApplying(true);

    try {
      await API.post(`/applications/apply/${selectedJob._id}`, {
        coverNote,
      });

      toast.success('Application submitted!');
      setModalOpen(false);
      setCoverNote('');
      setSelectedJob(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setCoverNote('');
    setSelectedJob(null);
  };

  const handleClearFilters = () => {
    setSearch('');
    setJobType(null);
    setSkills([]);
  };

  const hasActiveFilters = search.trim() || jobType || skills.length > 0;

  return (
    <div className="jobs-page">
      <div className="jobs-header">
        <h2>Available Jobs</h2>
        <p>Find the right opportunity for your skills and experience</p>
      </div>

      <div className="job-filters">
        <Input
          className="job-search"
          size="large"
          prefix={<SearchOutlined />}
          placeholder="Search jobs, companies, or locations..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          allowClear
        />

        <div className="filter-row">
          <Select
            className="filter-select"
            size="large"
            placeholder={
              <span>
                <FilterOutlined /> Job type
              </span>
            }
            value={jobType}
            onChange={setJobType}
            allowClear
            options={[
              { value: 'Full-time', label: 'Full-time' },
              { value: 'Part-time', label: 'Part-time' },
              { value: 'Internship', label: 'Internship' },
            ]}
          />

          <Select
            className="skills-select"
            mode="multiple"
            size="large"
            placeholder="Filter by skills"
            value={skills}
            onChange={setSkills}
            options={skillOptions}
            maxTagCount="responsive"
            allowClear
          />
        </div>

        <div className="filter-meta">
          <span className="result-count">
            {jobs.length} {jobs.length === 1 ? 'job' : 'jobs'} found
          </span>

          {hasActiveFilters && (
            <Button
              type="link"
              className="clear-filters-button"
              onClick={handleClearFilters}
            >
              Clear all filters
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="jobs-loading">
          <Spin size="large" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="jobs-empty">
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              hasActiveFilters
                ? 'No jobs match your filters'
                : 'No jobs posted yet'
            }
          >
            {hasActiveFilters && (
              <Button onClick={handleClearFilters}>Clear filters</Button>
            )}
          </Empty>
        </div>
      ) : (
        <div className="jobs-grid">
          {jobs.map(job => (
            <Card key={job._id} className="job-card">
              <h3
                className="job-title"
                onClick={() => navigate(`/jobs/${job._id}`)}
              >
                {job.title}
              </h3>

              <p className="company">{job.company}</p>

              <p className="location">
                <EnvironmentOutlined />
                {job.location || 'Location not specified'}
              </p>

              <Tag color={typeColor[job.type]}>{job.type}</Tag>

              <div className="skills">
                {job.skillsRequired?.map(skill => (
                  <Tag key={skill}>{skill}</Tag>
                ))}
              </div>

              <p className="deadline">
                Deadline:{' '}
                {job.deadline
                  ? new Date(job.deadline).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })
                  : 'Not specified'}
              </p>

              <Button
                type="primary"
                className="apply-button"
                onClick={() => handleApplyClick(job)}
              >
                Apply
              </Button>
            </Card>
          ))}
        </div>
      )}

      <Modal
        title={`Apply for ${selectedJob?.title || ''}`}
        open={modalOpen}
        onCancel={handleModalClose}
        onOk={handleApplySubmit}
        okText="Submit Application"
        confirmLoading={applying}
      >
        <p className="cover-note-label">
          Write a short cover note for this application:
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

export default Jobs;

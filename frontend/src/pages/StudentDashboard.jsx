import { useEffect, useState } from 'react';
import { Card, Statistic, Spin, Badge, Button, Empty } from 'antd';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import API from '../utils/axiosInstance';
import './StudentDashboard.css';

const statusConfig = {
  applied: {
    label: 'Applied',
    badgeStatus: 'processing',
  },
  reviewed: {
    label: 'Reviewed',
    badgeStatus: 'warning',
  },
  shortlisted: {
    label: 'Shortlisted',
    badgeStatus: 'success',
  },
  rejected: {
    label: 'Rejected',
    badgeStatus: 'error',
  },
  accepted: {
    label: 'Accepted',
    badgeStatus: 'success',
  },
};

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([API.get('/applications/my'), API.get('/auth/me')])
      .then(([appRes, profileRes]) => {
        setApplications(appRes.data);
        setProfile(profileRes.data.data);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const statusCount = status =>
    applications.filter(app => app.status === status).length;

  const hasResume = Boolean(profile?.resume);

  const recentApplications = [...applications]
    .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt))
    .slice(0, 3);

  const getStatusConfig = status => {
    return (
      statusConfig[status] ?? {
        label: status
          ? status.charAt(0).toUpperCase() + status.slice(1)
          : 'Unknown',
        badgeStatus: 'default',
      }
    );
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-banner">
        <div>
          <h2>Welcome back, {user?.name} 👋</h2>
          <p>Here's what's happening with your job search.</p>
        </div>

        {!hasResume && (
          <div className="profile-prompt">
            <span>Upload your resume to start applying</span>

            <Button
              size="small"
              type="primary"
              onClick={() => navigate('/profile')}
            >
              Go to Profile
            </Button>
          </div>
        )}
      </div>

      <div className="dashboard-stats">
        <Card>
          <Statistic title="Total Applied" value={applications.length} />
        </Card>

        <Card>
          <Statistic
            title="Reviewed"
            value={statusCount('reviewed')}
            styles={{ content: { color: '#d46b08' } }}
          />
        </Card>

        <Card>
          <Statistic
            title="Shortlisted"
            value={statusCount('shortlisted')}
            styles={{ content: { color: '#3f8600' } }}
          />
        </Card>

        <Card>
          <Statistic
            title="Rejected"
            value={statusCount('rejected')}
            styles={{ content: { color: '#cf1322' } }}
          />
        </Card>

        <Card>
          <Statistic
            title="Accepted"
            value={statusCount('accepted')}
            styles={{ content: { color: '#389e0d' } }}
          />
        </Card>
      </div>

      <div className="recent-section">
        <div className="recent-header">
          <h3>Recent Applications</h3>

          {applications.length > 0 && (
            <Button
              type="link"
              className="view-all-button"
              onClick={() => navigate('/my-applications')}
            >
              View All
            </Button>
          )}
        </div>

        {recentApplications.length === 0 ? (
          <div className="empty-recent">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No applications yet"
            >
              <Button type="primary" onClick={() => navigate('/jobs')}>
                Browse Jobs
              </Button>
            </Empty>
          </div>
        ) : (
          <div className="recent-list">
            {recentApplications.map(app => {
              const config = getStatusConfig(app.status);

              return (
                <div key={app._id} className="recent-item">
                  <div className="recent-job-info">
                    {app.job ? (
                      <>
                        <span
                          className="recent-job-title"
                          onClick={() => navigate(`/jobs/${app.job._id}`)}
                        >
                          {app.job.title}
                        </span>

                        <span className="recent-company">
                          {app.job.company}
                        </span>
                      </>
                    ) : (
                      <span className="unavailable-job">Job unavailable</span>
                    )}
                  </div>

                  <div className="recent-right">
                    <span className="recent-status-badge">
                      <Badge status={config.badgeStatus} text={config.label} />
                    </span>

                    <span className="recent-date">
                      {new Date(app.appliedAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;

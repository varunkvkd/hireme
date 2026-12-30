import { useEffect, useState } from 'react';
import { Table, Badge, Button, Spin, Empty } from 'antd';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import API from '../utils/axiosInstance';
import './MyApplications.css';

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
  accepted: {
    label: 'Accepted',
    badgeStatus: 'success',
  },
  rejected: {
    label: 'Rejected',
    badgeStatus: 'error',
  },
};

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await API.get('/applications/my');
        setApplications(res.data);
      } catch (err) {
        console.error('Failed to fetch applications:', err);
        toast.error('Failed to load applications');
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const getStatusConfig = status => {
    if (statusConfig[status]) {
      return statusConfig[status];
    }

    return {
      label: status
        ? status.charAt(0).toUpperCase() + status.slice(1)
        : 'Unknown',
      badgeStatus: 'default',
    };
  };

  const columns = [
    {
      title: 'Job Title',
      dataIndex: ['job', 'title'],
      key: 'jobTitle',
      width: 280,
      render: (title, record) => {
        if (!record.job) {
          return <span className="unavailable-job">Job unavailable</span>;
        }

        return (
          <Button
            type="link"
            className="job-title-link"
            onClick={() => navigate(`/jobs/${record.job._id}`)}
          >
            {title}
          </Button>
        );
      },
    },
    {
      title: 'Company',
      dataIndex: ['job', 'company'],
      key: 'company',
      width: 220,
      render: company => company || '—',
    },
    {
      title: 'Location',
      dataIndex: ['job', 'location'],
      key: 'location',
      width: 180,
      render: location => location || '—',
    },
    {
      title: 'Applied On',
      dataIndex: 'appliedAt',
      key: 'appliedAt',
      width: 180,
      render: date => {
        if (!date) {
          return '—';
        }

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
          return '—';
        }

        return parsedDate.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 170,
      render: status => {
        const config = getStatusConfig(status);

        return (
          <span className="application-status-badge">
            <Badge status={config.badgeStatus} text={config.label} />
          </span>
        );
      },
    },
  ];

  if (loading) {
    return (
      <div className="applications-loading">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="my-applications">
      <div className="applications-header">
        <div className="applications-heading">
          <h2>My Applications</h2>

          <p className="subtitle">
            Track the status of all your job applications
          </p>
        </div>

        {applications.length > 0 && (
          <span className="applications-count">
            {applications.length}{' '}
            {applications.length === 1 ? 'application' : 'applications'}
          </span>
        )}
      </div>

      {applications.length === 0 ? (
        <div className="applications-empty">
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="You haven't applied to any jobs yet"
          >
            <Button type="primary" onClick={() => navigate('/jobs')}>
              Browse Jobs
            </Button>
          </Empty>
        </div>
      ) : (
        <div className="applications-table-wrapper">
          <Table
            dataSource={applications}
            columns={columns}
            rowKey="_id"
            pagination={{
              pageSize: 10,
              hideOnSinglePage: true,
              showSizeChanger: false,
            }}
            scroll={{ x: 900 }}
          />
        </div>
      )}
    </div>
  );
};

export default MyApplications;

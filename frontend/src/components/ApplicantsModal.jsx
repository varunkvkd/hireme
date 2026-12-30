import { Modal, Table, Select, Spin, Empty, Button } from 'antd';

const ApplicantsModal = ({
  open,
  selectedJob,
  applicants,
  loading,
  onCancel,
  onStatusChange,
  onViewStudent,
}) => {
  const columns = [
    {
      title: 'Name',
      dataIndex: ['applicant', 'name'],
      render: (name, record) => (
        <Button
          type="link"
          style={{ padding: 0 }}
          onClick={() => onViewStudent(record.applicant)}
        >
          {name}
        </Button>
      ),
    },
    {
      title: 'Email',
      dataIndex: ['applicant', 'email'],
    },
    {
      title: 'Applied On',
      dataIndex: 'appliedAt',
      render: date =>
        new Date(date).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
    },
    {
      title: 'Resume',
      dataIndex: ['applicant', 'resume'],
      render: path =>
        path ? (
          <a
            href={`http://localhost:3000/uploads/${path}`}
            target="_blank"
            rel="noreferrer"
          >
            View Resume
          </a>
        ) : (
          'No resume'
        ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (status, record) => (
        <Select
          value={status}
          onChange={value => onStatusChange(record._id, value)}
          style={{ width: 130 }}
          options={[
            { value: 'applied', label: 'Applied' },
            { value: 'reviewed', label: 'Reviewed' },
            { value: 'shortlisted', label: 'Shortlisted' },
            { value: 'rejected', label: 'Rejected' },
            { value: 'accepted', label: 'Accepted' },
          ]}
        />
      ),
    },
  ];

  return (
    <Modal
      title={`Applicants for ${selectedJob?.title || ''}`}
      open={open}
      onCancel={onCancel}
      footer={null}
      width={800}
    >
      {loading ? (
        <div className="applicants-loading">
          <Spin />
        </div>
      ) : applicants.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No applicants yet"
        />
      ) : (
        <Table
          dataSource={applicants}
          columns={columns}
          rowKey="_id"
          pagination={false}
          scroll={{ x: 600 }}
        />
      )}
    </Modal>
  );
};

export default ApplicantsModal;

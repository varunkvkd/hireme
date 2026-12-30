import { Modal, Form, Input, Select, DatePicker } from 'antd';

const { TextArea } = Input;

const JobFormModal = ({
  open,
  editingJob,
  form,
  posting,
  onSubmit,
  onCancel,
}) => {
  return (
    <Modal
      title={editingJob ? 'Edit Job' : 'Post a New Job'}
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      okText={editingJob ? 'Save Changes' : 'Post Job'}
      confirmLoading={posting}
      centered
      styles={{
        body: {
          maxHeight: '65vh',
          overflowY: 'auto',
          paddingRight: 8,
        },
      }}
    >
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Form.Item
          name="title"
          label="Job Title"
          rules={[{ required: true }]}
        >
          <Input placeholder="e.g. Frontend Developer" />
        </Form.Item>

        <Form.Item
          name="company"
          label="Company"
          rules={[{ required: true }]}
        >
          <Input placeholder="e.g. Google" />
        </Form.Item>

        <Form.Item name="location" label="Location">
          <Input placeholder="e.g. Bangalore" />
        </Form.Item>

        <Form.Item
          name="type"
          label="Job Type"
          rules={[{ required: true }]}
        >
          <Select
            placeholder="Select type"
            options={[
              { value: 'Full-time', label: 'Full-time' },
              { value: 'Part-time', label: 'Part-time' },
              { value: 'Internship', label: 'Internship' },
            ]}
          />
        </Form.Item>

        <Form.Item name="description" label="Description">
          <TextArea rows={3} placeholder="Job description..." />
        </Form.Item>

        <Form.Item name="skillsRequired" label="Skills Required">
          <Input placeholder="e.g. React, Node.js, MongoDB (comma separated)" />
        </Form.Item>

        <Form.Item
          name="deadline"
          label="Deadline"
          rules={[{ required: true }]}
        >
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default JobFormModal;
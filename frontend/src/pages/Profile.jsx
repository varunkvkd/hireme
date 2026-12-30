import { useEffect, useState, useRef } from 'react';
import { Form, Input, Button, Tag, Spin, Divider, Card } from 'antd';
import { toast } from 'react-toastify';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import API from '../utils/axiosInstance';
import './Profile.css';

const { TextArea } = Input;

const Profile = () => {
  const { user, login, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);

  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState([]);
  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);

  const [resumeUploading, setResumeUploading] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const resumeRef = useRef();
  const photoRef = useRef();

  const [form] = Form.useForm();

  useEffect(() => {
    API.get('/auth/me')
      .then(res => {
        const data = res.data.data;
        setProfile(data);
        setSkills(data.skills || []);
        setEducation(data.education || []);
        setExperience(data.experience || []);
        form.setFieldsValue({
          name: data.name,
          bio: data.bio,
          location: data.location,
          github: data.github,
          linkedin: data.linkedin,
        });
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills(prev => [...prev, trimmed]);
    }
    setSkillInput('');
  };

  const handleRemoveSkill = skill => {
    setSkills(prev => prev.filter(s => s !== skill));
  };

  const handleEducationChange = (index, field, value) => {
    setEducation(prev =>
      prev.map((edu, i) => (i === index ? { ...edu, [field]: value } : edu))
    );
  };

  const handleAddEducation = () => {
    setEducation(prev => [...prev, { degree: '', institute: '', year: '' }]);
  };

  const handleRemoveEducation = index => {
    setEducation(prev => prev.filter((_, i) => i !== index));
  };

  const handleExperienceChange = (index, field, value) => {
    setExperience(prev =>
      prev.map((exp, i) => (i === index ? { ...exp, [field]: value } : exp))
    );
  };

  const handleAddExperience = () => {
    setExperience(prev => [...prev, { role: '', company: '', duration: '' }]);
  };

  const handleRemoveExperience = index => {
    setExperience(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async values => {
    setSaving(true);
    try {
      const payload = { ...values, skills, education, experience };
      const res = await API.patch('/profile/update', payload);
      setProfile(res.data);
      login(res.data, token);
      setEditMode(false);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async e => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('resume', file);
    setResumeUploading(true);
    try {
      const res = await API.post('/profile/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile(res.data);
      toast.success('Resume uploaded!');
    } catch (err) {
      toast.error('Failed to upload resume');
    } finally {
      setResumeUploading(false);
    }
  };

  const handlePhotoUpload = async e => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('profileImage', file);
    setPhotoUploading(true);
    try {
      const res = await API.patch('/profile/photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile(res.data);
      login(res.data, token);
      toast.success('Photo updated!');
    } catch (err) {
      toast.error('Failed to upload photo');
    } finally {
      setPhotoUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <Spin size="large" />
      </div>
    );
  }
  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-photo-wrapper">
          {profile?.profileImage ? (
            <img
              src={`http://localhost:3000/uploads/${profile.profileImage}`}
              alt="profile"
              className="profile-photo"
            />
          ) : (
            <div className="profile-photo-placeholder">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          )}
          <button
            className="photo-edit-btn"
            onClick={() => photoRef.current.click()}
          >
            {photoUploading ? 'Uploading...' : 'Change Photo'}
          </button>
          <input
            type="file"
            accept="image/*"
            ref={photoRef}
            style={{ display: 'none' }}
            onChange={handlePhotoUpload}
          />
        </div>
        <div className="profile-identity">
          <h2>{user?.name}</h2>
          <p className="profile-email">{user?.email}</p>
          <Tag color={user?.role === 'student' ? 'blue' : 'purple'}>
            {user?.role}
          </Tag>
        </div>
      </div>

      {!editMode ? (
        <div className="profile-view">
          <Card className="profile-card" title="Basic Info">
            {profile?.bio ? (
              <p>{profile.bio}</p>
            ) : (
              <p className="empty-text">No bio added yet.</p>
            )}
            {profile?.location && (
              <p className="profile-location">📍 {profile.location}</p>
            )}
            {(profile?.github || profile?.linkedin) && (
              <div className="view-links">
                {profile?.github && (
                  <a href={profile.github} target="_blank" rel="noreferrer">
                    <FaGithub size={18} />
                    GitHub
                  </a>
                )}
                {profile?.linkedin && (
                  <a href={profile.linkedin} target="_blank" rel="noreferrer">
                    <FaLinkedin size={18} color="#0077b5" />
                    LinkedIn
                  </a>
                )}
              </div>
            )}
          </Card>

          {user?.role === 'student' && (
            <>
              <Card className="profile-card" title="Skills">
                {skills.length > 0 ? (
                  <div className="skills-list">
                    {skills.map(s => (
                      <Tag key={s}>{s}</Tag>
                    ))}
                  </div>
                ) : (
                  <p className="empty-text">No skills added yet.</p>
                )}
              </Card>

              <Card className="profile-card" title="Education">
                {education.length > 0 ? (
                  education.map((edu, i) => (
                    <p key={i} className="profile-entry-text">
                      {edu.degree} — {edu.institute} ({edu.year})
                    </p>
                  ))
                ) : (
                  <p className="empty-text">No education added yet.</p>
                )}
              </Card>

              <Card className="profile-card" title="Experience">
                {experience.length > 0 ? (
                  experience.map((exp, i) => (
                    <p key={i} className="profile-entry-text">
                      {exp.role} at {exp.company} ({exp.duration})
                    </p>
                  ))
                ) : (
                  <p className="empty-text">No experience added yet.</p>
                )}
              </Card>

              <Card className="profile-card" title="Resume">
                {profile?.resume ? (
                  <a
                    href={`http://localhost:3000/uploads/${profile.resume}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View Current Resume
                  </a>
                ) : (
                  <p className="empty-text">No resume uploaded yet.</p>
                )}
                <div className="resume-actions">
                  <Button
                    size="small"
                    onClick={() => resumeRef.current.click()}
                    loading={resumeUploading}
                  >
                    {profile?.resume ? 'Replace Resume' : 'Upload Resume'}
                  </Button>
                  <input
                    type="file"
                    accept=".pdf"
                    ref={resumeRef}
                    style={{ display: 'none' }}
                    onChange={handleResumeUpload}
                  />
                </div>
              </Card>
            </>
          )}

          <Button
            type="primary"
            className="edit-profile-button"
            onClick={() => setEditMode(true)}
          >
            Edit Profile
          </Button>
        </div>
      ) : (
        /* EDIT MODE */
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Divider orientation="left">Basic Info</Divider>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input placeholder="Your full name" />
          </Form.Item>
          <Form.Item name="bio" label="Bio">
            <TextArea
              rows={3}
              placeholder="Tell recruiters about yourself..."
            />
          </Form.Item>
          <div className="form-row">
            <Form.Item name="location" label="Location" style={{ flex: 1 }}>
              <Input placeholder="e.g. Kozhikode, Kerala" />
            </Form.Item>
            <Form.Item name="github" label="GitHub URL" style={{ flex: 1 }}>
              <Input placeholder="https://github.com/username" />
            </Form.Item>
            <Form.Item name="linkedin" label="LinkedIn URL" style={{ flex: 1 }}>
              <Input placeholder="https://linkedin.com/in/username" />
            </Form.Item>
          </div>

          {user?.role === 'student' && (
            <>
              <Divider orientation="left">Skills</Divider>
              <div className="skill-input-row">
                <Input
                  value={skillInput}
                  onChange={e => setSkillInput(e.target.value)}
                  onPressEnter={handleAddSkill}
                  placeholder="Type a skill and press Enter or Add"
                  style={{ flex: 1 }}
                />
                <Button onClick={handleAddSkill}>Add</Button>
              </div>
              <div className="skills-list">
                {skills.map(skill => (
                  <Tag
                    key={skill}
                    closable
                    onClose={() => handleRemoveSkill(skill)}
                  >
                    {skill}
                  </Tag>
                ))}
              </div>

              <Divider orientation="left">Education</Divider>
              {education.map((edu, i) => (
                <div key={i} className="entry-row">
                  <Input
                    placeholder="Degree"
                    value={edu.degree}
                    onChange={e =>
                      handleEducationChange(i, 'degree', e.target.value)
                    }
                  />
                  <Input
                    placeholder="Institute"
                    value={edu.institute}
                    onChange={e =>
                      handleEducationChange(i, 'institute', e.target.value)
                    }
                  />
                  <Input
                    placeholder="Year"
                    value={edu.year}
                    onChange={e =>
                      handleEducationChange(i, 'year', e.target.value)
                    }
                    style={{ width: 100 }}
                  />
                  <Button danger onClick={() => handleRemoveEducation(i)}>
                    Remove
                  </Button>
                </div>
              ))}
              <Button onClick={handleAddEducation} style={{ marginBottom: 16 }}>
                + Add Education
              </Button>

              <Divider orientation="left">Experience</Divider>
              {experience.map((exp, i) => (
                <div key={i} className="entry-row">
                  <Input
                    placeholder="Role"
                    value={exp.role}
                    onChange={e =>
                      handleExperienceChange(i, 'role', e.target.value)
                    }
                  />
                  <Input
                    placeholder="Company"
                    value={exp.company}
                    onChange={e =>
                      handleExperienceChange(i, 'company', e.target.value)
                    }
                  />
                  <Input
                    placeholder="Duration e.g. Jan 2024 - Present"
                    value={exp.duration}
                    onChange={e =>
                      handleExperienceChange(i, 'duration', e.target.value)
                    }
                  />
                  <Button danger onClick={() => handleRemoveExperience(i)}>
                    Remove
                  </Button>
                </div>
              ))}
              <Button
                onClick={handleAddExperience}
                style={{ marginBottom: 16 }}
              >
                + Add Experience
              </Button>
            </>
          )}

          <Divider />
          <div className="form-actions">
            <Button onClick={() => setEditMode(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={saving}>
              Save Profile
            </Button>
          </div>
        </Form>
      )}
    </div>
  );
};

export default Profile;

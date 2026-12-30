import { Modal, Tag } from 'antd';
import { FaGithub, FaLinkedin } from 'react-icons/fa';

const StudentProfileModal = ({
  open,
  student,
  onCancel,
}) => {
  return (
    <Modal
      title="Student Profile"
      open={open}
      onCancel={onCancel}
      footer={null}
    >
      {student && (
        <div className="student-profile">
          <div className="student-profile-header">
            {student.profileImage ? (
              <img
                src={`http://localhost:3000/uploads/${student.profileImage}`}
                alt={`${student.name || 'Student'} profile`}
                className="student-profile-image"
              />
            ) : (
              <div className="student-profile-placeholder">
                {student.name?.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="student-profile-identity">
              <h3>{student.name}</h3>
              <p>{student.email}</p>

              {student.location && (
                <span>📍 {student.location}</span>
              )}
            </div>
          </div>

          {student.bio && (
            <div className="student-profile-section">
              <strong>Bio</strong>
              <p>{student.bio}</p>
            </div>
          )}

          {student.skills?.length > 0 && (
            <div className="student-profile-section">
              <strong>Skills</strong>

              <div className="student-profile-skills">
                {student.skills.map(skill => (
                  <Tag key={skill}>{skill}</Tag>
                ))}
              </div>
            </div>
          )}

          {student.education?.length > 0 && (
            <div className="student-profile-section">
              <strong>Education</strong>

              {student.education.map((education, index) => (
                <p key={index}>
                  {education.degree} — {education.institute} (
                  {education.year})
                </p>
              ))}
            </div>
          )}

          {student.experience?.length > 0 && (
            <div className="student-profile-section">
              <strong>Experience</strong>

              {student.experience.map((experience, index) => (
                <p key={index}>
                  {experience.role} at {experience.company} (
                  {experience.duration})
                </p>
              ))}
            </div>
          )}

          {(student.github || student.linkedin) && (
            <div className="student-profile-links">
              {student.github && (
                <a
                  href={student.github}
                  target="_blank"
                  rel="noreferrer"
                >
                  <FaGithub size={18} />
                  GitHub
                </a>
              )}

              {student.linkedin && (
                <a
                  href={student.linkedin}
                  target="_blank"
                  rel="noreferrer"
                >
                  <FaLinkedin size={18} />
                  LinkedIn
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};

export default StudentProfileModal;
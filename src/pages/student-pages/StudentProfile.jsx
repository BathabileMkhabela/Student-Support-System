import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../utilities/axiosConfig';
import './StudentProfile.css';

const useFacultyDepartments = () => {
  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]);
  useEffect(() => {
    api.get('/api/institutions/faculties').then(r => setFaculties(r.data || [])).catch(() => {});
    api.get('/api/institutions/departments').then(r => setDepartments(r.data || [])).catch(() => {});
  }, []);
  const deptsForFaculty = (facultyName) => {
    const fac = faculties.find(f => f.name === facultyName);
    if (!fac) return departments;
    return departments.filter(d => d.facultyId === fac.id);
  };
  return { faculties, departments, deptsForFaculty };
};

const StudentProfile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingStudentProfile, setSavingStudentProfile] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  // Profile data state
  const [profile, setProfile] = useState({
    firstNames: '',
    lastName: '',
    email: '',
    contactNumber: '',
    paypalEmail: '',
    username: '',
    roles: [],
    hasProfileImage: false
  });

  const { faculties, deptsForFaculty } = useFacultyDepartments();

  // Student academic profile state
  const [studentProfile, setStudentProfile] = useState({
    studentNumber: '',
    faculty: '',
    department: '',
    qualification: '',
    yearOfStudy: '',
    campus: '',
    enrollmentStatus: 'ACTIVE',
    registrationDate: '',
    expectedGraduationYear: '',
    advisorName: '',
    advisorEmail: '',
    studyMode: '',
    specialNeeds: '',
    extracurricularInterests: ''
  });
  const [hasStudentProfile, setHasStudentProfile] = useState(false);

  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Image upload state
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // Fetch profile data on mount
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const [accountRes, userRes] = await Promise.all([
        api.get('/api/account/me'),
        api.get('/api/v1/users/me').catch(() => null)
      ]);
      setProfile(accountRes.data);

      if (userRes && userRes.data?.profile) {
        const p = userRes.data.profile;
        setHasStudentProfile(true);
        setStudentProfile({
          studentNumber: p.studentNumber || '',
          faculty: p.faculty || '',
          department: p.department || '',
          qualification: p.qualification || '',
          yearOfStudy: p.yearOfStudy || '',
          campus: p.campus || '',
          enrollmentStatus: p.enrollmentStatus || 'ACTIVE',
          registrationDate: p.registrationDate || '',
          expectedGraduationYear: p.expectedGraduationYear || '',
          advisorName: p.advisorName || '',
          advisorEmail: p.advisorEmail || '',
          studyMode: p.studyMode || '',
          specialNeeds: p.specialNeeds || '',
          extracurricularInterests: p.extracurricularInterests || ''
        });
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleStudentProfileChange = (e) => {
    const { name, value } = e.target;
    setStudentProfile(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'faculty' ? { department: '' } : {})
    }));
  };

  const handleStudentProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingStudentProfile(true);
    try {
      const payload = {
        ...studentProfile,
        yearOfStudy: studentProfile.yearOfStudy ? parseInt(studentProfile.yearOfStudy) : null,
        expectedGraduationYear: studentProfile.expectedGraduationYear
          ? parseInt(studentProfile.expectedGraduationYear)
          : null,
        registrationDate: studentProfile.registrationDate || null
      };

      if (hasStudentProfile) {
        await api.put('/api/v1/users/student', payload);
      } else {
        await api.post('/api/v1/users/student', payload);
        setHasStudentProfile(true);
      }
      toast.success('Academic profile updated successfully');
    } catch (error) {
      console.error('Failed to update academic profile:', error);
      toast.error(error.response?.data || 'Failed to update academic profile');
    } finally {
      setSavingStudentProfile(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be less than 2MB');
      return;
    }

    setSelectedImage(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await api.put('/api/account', {
        email: profile.email,
        contactNumber: profile.contactNumber || '',
        paypalEmail: profile.paypalEmail || '',
        firstNames: profile.firstNames,
        lastName: profile.lastName
      });
      
      setProfile(response.data);
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast.error(error.response?.data || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async () => {
    if (!selectedImage) return;

    setUploadingImage(true);
    const formData = new FormData();
    formData.append('file', selectedImage);

    try {
      await api.put('/api/account/profile-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      toast.success('Profile image updated');
      setSelectedImage(null);
      setImagePreview(null);
      
      // Update hasProfileImage flag
      setProfile(prev => ({ ...prev, hasProfileImage: true }));
      
      // Force image refresh in UI
      const timestamp = Date.now();
      const imgElement = document.getElementById('profile-avatar');
      if (imgElement) {
        imgElement.src = `/api/account/profile-image?t=${timestamp}`;
      }
    } catch (error) {
      console.error('Failed to upload image:', error);
      toast.error(error.response?.data || 'Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleImageDelete = async () => {
    if (!window.confirm('Are you sure you want to remove your profile image?')) return;

    setUploadingImage(true);
    try {
      await api.delete('/api/account/profile-image');
      
      toast.success('Profile image removed');
      setProfile(prev => ({ ...prev, hasProfileImage: false }));
      
      // Reset preview if any
      setSelectedImage(null);
      setImagePreview(null);
    } catch (error) {
      console.error('Failed to delete image:', error);
      toast.error(error.response?.data || 'Failed to delete image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    // Validate passwords
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setChangingPassword(true);

    try {
      await api.post('/api/account/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      
      toast.success('Password changed successfully');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('Failed to change password:', error);
      toast.error(error.response?.data || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  const getFullName = () => {
    return `${profile.firstNames || ''} ${profile.lastName || ''}`.trim() || 'Student';
  };

  if (loading) {
    return (
      <div className="profile-loading-container">
        <LoadingSpinner size="large" />
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="student-profile-container">
      <div className="profile-header">
        <h1>My Profile</h1>
        <p>Manage your personal information and settings</p>
      </div>

      <div className="profile-grid">
        {/* Profile Image Card */}
        <div className="profile-card image-card">
          <h3>Profile Picture</h3>
          <div className="profile-image-section">
            <div className="profile-avatar-large">
              {imagePreview ? (
                <img 
                  src={imagePreview} 
                  alt="Preview" 
                  id="profile-avatar-preview"
                />
              ) : (
                <img 
                  src={profile.hasProfileImage 
                    ? `/api/account/profile-image?t=${Date.now()}` 
                    : '/icons/user-circle.svg'
                  } 
                  alt={getFullName()}
                  id="profile-avatar"
                  onError={(e) => {
                    e.target.src = '/icons/user-circle.svg';
                  }}
                />
              )}
            </div>

            <div className="profile-image-actions">
              <input
                type="file"
                id="image-upload"
                accept="image/*"
                onChange={handleImageSelect}
                style={{ display: 'none' }}
              />
              
              {!selectedImage ? (
                <>
                  <button
                    className="btn-upload"
                    onClick={() => document.getElementById('image-upload').click()}
                    disabled={uploadingImage}
                  >
                    📷 Choose Image
                  </button>
                  {profile.hasProfileImage && (
                    <button
                      className="btn-delete"
                      onClick={handleImageDelete}
                      disabled={uploadingImage}
                    >
                      🗑️ Remove
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    className="btn-save"
                    onClick={handleImageUpload}
                    disabled={uploadingImage}
                  >
                    {uploadingImage ? 'Uploading...' : '💾 Save Image'}
                  </button>
                  <button
                    className="btn-cancel"
                    onClick={() => {
                      setSelectedImage(null);
                      setImagePreview(null);
                    }}
                    disabled={uploadingImage}
                  >
                    ✕ Cancel
                  </button>
                </>
              )}
            </div>
            <p className="image-hint">Max size: 2MB (PNG, JPG)</p>
          </div>
        </div>

        {/* Personal Info Card */}
        <div className="profile-card info-card">
          <h3>Personal Information</h3>
          <form onSubmit={handleProfileSubmit} className="profile-form">
            <div className="form-row">
              <div className="form-group">
                <label>First Names</label>
                <input
                  type="text"
                  name="firstNames"
                  value={profile.firstNames || ''}
                  onChange={handleInputChange}
                  placeholder="Your first names"
                />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={profile.lastName || ''}
                  onChange={handleInputChange}
                  placeholder="Your last name"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                value={profile.username || ''}
                disabled
                className="readonly-field"
              />
              <small className="field-hint">Username cannot be changed</small>
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={profile.email || ''}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Contact Number</label>
              <input
                type="tel"
                name="contactNumber"
                value={profile.contactNumber || ''}
                onChange={handleInputChange}
                placeholder="e.g., +27 63 816 5250"
              />
            </div>

            <div className="form-group">
              <label>PayPal Email (for payments)</label>
              <input
                type="email"
                name="paypalEmail"
                value={profile.paypalEmail || ''}
                onChange={handleInputChange}
                placeholder="your-paypal@email.com"
              />
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn-save-profile"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Card */}
        <div className="profile-card password-card">
          <h3>Change Password</h3>
          <form onSubmit={handlePasswordSubmit} className="password-form">
            <div className="form-group">
              <label>Current Password</label>
              <input
                type="password"
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                required
                placeholder="Enter current password"
              />
            </div>

            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                required
                minLength={8}
                placeholder="Min. 8 characters"
              />
            </div>

            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                required
                placeholder="Re-enter new password"
              />
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn-change-password"
                disabled={changingPassword}
              >
                {changingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>

        {/* Student Academic Profile Card */}
        <div className="profile-card student-profile-card">
          <h3>Academic Profile</h3>
          <form onSubmit={handleStudentProfileSubmit} className="profile-form">
            <div className="form-row">
              <div className="form-group">
                <label>Student Number</label>
                <input
                  type="text"
                  name="studentNumber"
                  value={studentProfile.studentNumber}
                  onChange={handleStudentProfileChange}
                  placeholder="e.g., STU2024001"
                />
              </div>
              <div className="form-group">
                <label>Campus</label>
                <input
                  type="text"
                  name="campus"
                  value={studentProfile.campus}
                  onChange={handleStudentProfileChange}
                  placeholder="e.g., Main Campus"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Faculty</label>
                <select
                  name="faculty"
                  value={studentProfile.faculty}
                  onChange={handleStudentProfileChange}
                >
                  <option value="">— Select faculty —</option>
                  {faculties.map(f => (
                    <option key={f.id} value={f.name}>{f.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Department</label>
                <select
                  name="department"
                  value={studentProfile.department}
                  onChange={handleStudentProfileChange}
                  disabled={!studentProfile.faculty}
                >
                  <option value="">— Select department —</option>
                  {deptsForFaculty(studentProfile.faculty).map(d => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
                {!studentProfile.faculty && (
                  <small className="field-hint">Select a faculty first</small>
                )}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Qualification</label>
                <input
                  type="text"
                  name="qualification"
                  value={studentProfile.qualification}
                  onChange={handleStudentProfileChange}
                  placeholder="e.g., BSc Computer Science"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Year of Study</label>
                <input
                  type="number"
                  name="yearOfStudy"
                  value={studentProfile.yearOfStudy}
                  onChange={handleStudentProfileChange}
                  placeholder="e.g., 2"
                  min={1}
                  max={10}
                />
              </div>
              <div className="form-group">
                <label>Expected Graduation Year</label>
                <input
                  type="number"
                  name="expectedGraduationYear"
                  value={studentProfile.expectedGraduationYear}
                  onChange={handleStudentProfileChange}
                  placeholder="e.g., 2027"
                  min={2020}
                  max={2060}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Enrollment Status</label>
                <select
                  name="enrollmentStatus"
                  value={studentProfile.enrollmentStatus}
                  onChange={handleStudentProfileChange}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="SUSPENDED">Suspended</option>
                  <option value="GRADUATED">Graduated</option>
                  <option value="DEFERRED">Deferred</option>
                </select>
              </div>
              <div className="form-group">
                <label>Study Mode</label>
                <select
                  name="studyMode"
                  value={studentProfile.studyMode}
                  onChange={handleStudentProfileChange}
                >
                  <option value="">Select mode</option>
                  <option value="FULL_TIME">Full-Time</option>
                  <option value="PART_TIME">Part-Time</option>
                  <option value="DISTANCE">Distance / Online</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Registration Date</label>
              <input
                type="date"
                name="registrationDate"
                value={studentProfile.registrationDate}
                onChange={handleStudentProfileChange}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Advisor Name</label>
                <input
                  type="text"
                  name="advisorName"
                  value={studentProfile.advisorName}
                  onChange={handleStudentProfileChange}
                  placeholder="e.g., Dr. Jane Smith"
                />
              </div>
              <div className="form-group">
                <label>Advisor Email</label>
                <input
                  type="email"
                  name="advisorEmail"
                  value={studentProfile.advisorEmail}
                  onChange={handleStudentProfileChange}
                  placeholder="advisor@university.ac.za"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Special Needs / Accommodations</label>
              <textarea
                name="specialNeeds"
                value={studentProfile.specialNeeds}
                onChange={handleStudentProfileChange}
                placeholder="Describe any special needs or accommodations required"
                rows={3}
              />
            </div>

            <div className="form-group">
              <label>Extracurricular Interests</label>
              <textarea
                name="extracurricularInterests"
                value={studentProfile.extracurricularInterests}
                onChange={handleStudentProfileChange}
                placeholder="e.g., coding club, chess, community service"
                rows={3}
              />
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn-save-profile"
                disabled={savingStudentProfile}
              >
                {savingStudentProfile ? 'Saving...' : hasStudentProfile ? 'Update Academic Profile' : 'Create Academic Profile'}
              </button>
            </div>
          </form>
        </div>

        {/* Account Info Card */}
        <div className="profile-card account-card">
          <h3>Account Information</h3>
          <div className="account-info-list">
            <div className="info-item">
              <span className="info-label">Roles</span>
              <span className="info-value">
                {profile.roles?.map(role => (
                  <span key={role} className="role-badge">{role}</span>
                ))}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Member Since</span>
              <span className="info-value">
                {profile.createdAt 
                  ? new Date(profile.createdAt).toLocaleDateString() 
                  : '—'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
import { useContext, useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import AuthContext from '../context/AuthContext';

const getProfileImageSrc = (profileImage) => {
  if (!profileImage) {
    return '';
  }

  if (typeof profileImage === 'string') {
    return profileImage.startsWith('data:image/') ? profileImage : '';
  }

  if (!profileImage.data) {
    return '';
  }

  if (String(profileImage.data).startsWith('data:image/')) {
    return profileImage.data;
  }

  if (!profileImage.contentType) {
    return '';
  }

  return `data:${profileImage.contentType};base64,${profileImage.data}`;
};

const loadImage = (src) => {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Unable to load selected image'));
    image.src = src;
  });
};

const fileToDataUrl = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Unable to read selected image'));
    reader.readAsDataURL(file);
  });
};

const fileToImageBlob = async (file) => {
  const originalDataUrl = await fileToDataUrl(file);
  const image = await loadImage(originalDataUrl);
  const maxSize = 640;
  const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  canvas.width = width;
  canvas.height = height;
  context.drawImage(image, 0, 0, width, height);

  const contentType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Unable to prepare selected image'));
          return;
        }

        resolve(blob);
      },
      contentType,
      0.82
    );
  });
};

const Profile = () => {
  const { user, updateProfile } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    bio: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [profileImage, setProfileImage] = useState(null);
  const [removeProfileImage, setRemoveProfileImage] = useState(false);
  const [preview, setPreview] = useState('');
  const [isPreparingImage, setIsPreparingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        bio: user.bio || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setPreview(getProfileImageSrc(user.profileImage));
      setProfileImage(null);
      setRemoveProfileImage(false);
    }
  }, [user]);

  const initials = useMemo(() => {
    return formData.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('') || 'U';
  }, [formData.name]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];
    setError('');
    setMessage('');

    if (!file) {
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please choose a JPG, PNG, WEBP, or GIF image.');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Please choose an image under 5 MB.');
      event.target.value = '';
      return;
    }

    const instantPreview = URL.createObjectURL(file);
    setPreview(instantPreview);
    setProfileImage(null);
    setRemoveProfileImage(false);
    setIsPreparingImage(true);

    try {
      const imageBlob = await fileToImageBlob(file);

      if (imageBlob.size > 4 * 1024 * 1024) {
        setError('Profile image is still too large after compression. Please choose a smaller image.');
        event.target.value = '';
        setPreview(getProfileImageSrc(user?.profileImage));
        return;
      }

      const extension = imageBlob.type === 'image/png' ? 'png' : 'jpg';
      setProfileImage(new File([imageBlob], `profile-image.${extension}`, { type: imageBlob.type }));
      setRemoveProfileImage(false);
    } catch (readError) {
      setError(readError.message);
      setPreview(getProfileImageSrc(user?.profileImage));
    } finally {
      URL.revokeObjectURL(instantPreview);
      setIsPreparingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setProfileImage(null);
    setPreview('');
    setRemoveProfileImage(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    if (isPreparingImage) {
      setSaving(false);
      setError('Please wait for the profile image preview to finish preparing.');
      return;
    }

    if (formData.newPassword || formData.currentPassword || formData.confirmPassword) {
      if (!formData.currentPassword || !formData.newPassword || !formData.confirmPassword) {
        setSaving(false);
        setError('Fill current password, new password, and confirm password to change password.');
        return;
      }

      if (formData.newPassword !== formData.confirmPassword) {
        setSaving(false);
        setError('New password and confirm password do not match.');
        return;
      }

      if (formData.newPassword.length < 6) {
        setSaving(false);
        setError('New password must be at least 6 characters.');
        return;
      }
    }

    const payload = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (key === 'confirmPassword') {
        return;
      }

      payload.append(key, value);
    });
    payload.append('removeProfileImage', String(removeProfileImage));

    if (profileImage) {
      payload.append('profileImage', profileImage);
    }

    const result = await updateProfile(payload);

    setSaving(false);

    if (result.success) {
      setMessage('Profile updated successfully.');
      setProfileImage(null);
      setRemoveProfileImage(false);
      setFormData((current) => ({
        ...current,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));
    } else {
      setError(result.message);
    }
  };

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <span>My Profile</span>
          </h1>
          <p className="page-subtitle">Update your account details and profile image.</p>
        </div>
      </div>

      <div className="profile-grid">
        <section className="card profile-summary-card">
          <div className="profile-avatar-large">
            {preview ? (
              <img src={preview} alt={`${formData.name || 'User'} profile`} />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <h2>{formData.name || 'User Profile'}</h2>
          <p>{user?.role === 'admin' ? 'Administrator' : 'Employee'}</p>
          <div className="profile-meta">
            <span>{formData.email || 'No email set'}</span>
            <span>{formData.phone || 'No phone number set'}</span>
          </div>
        </section>

        <section className="card">
          <form onSubmit={handleSubmit} className="profile-form">
            {error && <div className="alert alert-danger">{error}</div>}
            {message && <div className="alert alert-success">{message}</div>}

            <div className="form-grid-2">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  required
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="form-group">
                <label>Profile Image</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageChange}
                />
                <small className="form-hint">JPG, PNG, WEBP, or GIF under 5 MB. Large images are resized before MongoDB upload.</small>
              </div>
            </div>

            <div className="form-group">
              <label>Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter address"
                rows={3}
              />
            </div>

            <div className="form-group">
              <label>Bio</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Add a short profile note"
                rows={4}
              />
            </div>

            <div className="profile-password-panel">
              <div>
                <h3>Change Password</h3>
                <p>Leave these fields blank if you do not want to change your password.</p>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>Current Password</label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    placeholder="Enter current password"
                    autoComplete="current-password"
                  />
                </div>

                <div className="form-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                />
              </div>
            </div>

            <div className="form-actions">
              {preview && (
                <button type="button" className="btn btn-secondary" onClick={handleRemoveImage}>
                  Remove Image
                </button>
              )}
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : isPreparingImage ? 'Preparing Image...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </Layout>
  );
};

export default Profile;

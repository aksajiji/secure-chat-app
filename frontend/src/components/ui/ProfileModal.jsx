import React, { useState, useRef } from 'react';
import { X, Camera, Save } from 'lucide-react';
import Avatar from './Avatar';
import Button from './Button';
import Input from './Input';
import { authApi } from '../../api/authApi';

const ProfileModal = ({ user, token, onClose, onUpdate }) => {
  const [username, setUsername] = useState(user.username || '');
  const [bio, setBio] = useState(user.bio || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user.avatar || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      if (username !== user.username) formData.append('username', username);
      if (bio !== user.bio) formData.append('bio', bio);
      if (avatarFile) formData.append('avatar', avatarFile);

      const response = await authApi.updateProfile(formData, token);
      onUpdate(response.data.user);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <h2 style={styles.title}>Edit Profile</h2>
          <button style={styles.closeBtn} onClick={onClose}>
            <X size={18} color="var(--text-secondary)" />
          </button>
        </div>

        <div style={styles.body}>
          <div style={styles.avatarSection}>
            <div style={styles.avatarWrap}>
              <Avatar username={username} size={80} src={avatarPreview} />
              <button style={styles.cameraBtn} onClick={() => fileRef.current?.click()}>
                <Camera size={14} color="#fff" />
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleAvatarChange}
            />
            <p style={styles.avatarHint}>Click to change photo</p>
          </div>

          {error && <div style={styles.errorBanner}><span style={styles.errorText}>{error}</span></div>}

          <Input
            label="Username"
            name="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Your username"
          />

          <div style={styles.fieldWrap}>
            <label style={styles.label}>Bio</label>
            <textarea
              style={styles.textarea}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell something about yourself..."
              maxLength={160}
              rows={3}
            />
            <span style={styles.charCount}>{bio.length}/160</span>
          </div>

          <Button loading={loading} icon={<Save size={16} />} onClick={handleSave}>
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '16px',
  },
  modal: {
    width: '100%',
    maxWidth: '420px',
    backgroundColor: 'var(--bg-primary)',
    borderRadius: 'var(--radius-xl)',
    boxShadow: 'var(--shadow-lg)',
    border: '1px solid var(--border-color)',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 24px',
    borderBottom: '1px solid var(--border-color)',
  },
  title: {
    fontSize: '17px',
    fontWeight: '700',
    color: 'var(--text-primary)',
  },
  closeBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-secondary)',
    cursor: 'pointer',
  },
  body: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  avatarSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
  },
  avatarWrap: {
    position: 'relative',
    display: 'inline-block',
  },
  cameraBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: '26px',
    height: '26px',
    borderRadius: '50%',
    backgroundColor: 'var(--accent-primary)',
    border: '2px solid var(--bg-primary)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarHint: {
    fontSize: '12px',
    color: 'var(--text-muted)',
  },
  errorBanner: {
    padding: '10px 14px',
    borderRadius: 'var(--radius-md)',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
  },
  errorText: { fontSize: '13px', color: '#dc2626' },
  fieldWrap: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '13px',
    fontWeight: '500',
    color: 'var(--text-secondary)',
  },
  textarea: {
    width: '100%',
    padding: '10px 14px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    fontSize: '14px',
    resize: 'vertical',
    outline: 'none',
    fontFamily: 'inherit',
    lineHeight: '1.5',
    boxSizing: 'border-box',
  },
  charCount: {
    fontSize: '11px',
    color: 'var(--text-muted)',
    textAlign: 'right',
  },
};

export default ProfileModal;
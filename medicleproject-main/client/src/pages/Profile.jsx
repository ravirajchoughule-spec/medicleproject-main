import React, { useState, useEffect } from 'react';
import { User, ShieldCheck, Camera, Save } from 'lucide-react';
import { FormInput } from '../components/FormInput';

export const Profile = ({ user, onProfileUpdate }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setPassword(user.password || '');
      setPreview(user.image ? `/userimage/${user.image}` : '');
    }
  }, [user]);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!confirm('Save updates to admin account credentials?')) return;

    setSaving(true);
    setMessage('');

    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    if (file) {
      formData.append('img', file);
    }

    try {
      const response = await fetch('/api/update-user', {
        method: 'POST',
        body: formData // Uses multipart/form-data for file uploads
      });

      const result = await response.json();
      if (result.success) {
        setMessage('Administrative credentials updated successfully.');
        onProfileUpdate(result.user); // Lift session update
      } else {
        setMessage(result.message || 'Error updating profile credentials.');
      }
    } catch (err) {
      setMessage('Failed to connect to the server.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="page-header">
        <h2 className="page-title">Profile Credentials Settings</h2>
      </div>

      <div className="card">
        <h4 className="card-title text-primary">
          <User size={20} style={{ color: 'hsl(var(--primary))' }} /> Administrative Account Settings
        </h4>

        {message && (
          <div style={{
            padding: '12px 16px',
            borderRadius: '8px',
            backgroundColor: message.includes('success') ? 'hsla(var(--success), 0.1)' : 'hsla(var(--danger), 0.1)',
            color: message.includes('success') ? 'hsl(var(--success))' : 'hsl(var(--danger))',
            fontWeight: 600,
            fontSize: '0.88rem',
            marginBottom: '20px'
          }}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} encType="multipart/form-data">
          {/* Avatar Picture Picker */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '28px', gap: '12px' }}>
            <div style={{ position: 'relative' }}>
              <img
                src={preview || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150'}
                alt="User Profile"
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150' }}
                style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '3px solid hsl(var(--primary))'
                }}
              />
              <label 
                htmlFor="avatar-upload" 
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  backgroundColor: 'hsl(var(--primary))',
                  color: '#fff',
                  padding: '8px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'var(--shadow)'
                }}
              >
                <Camera size={16} />
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </div>
            <span style={{ fontSize: '0.82rem', fontWeight: 650, color: 'hsl(var(--text-muted))' }}>
              Upload JPG or PNG avatar image (optional)
            </span>
          </div>

          <FormInput
            label="Administrative Username"
            type="text"
            name="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            placeholder="Enter administrative username"
          />

          <FormInput
            label="Administrative Secure Password"
            type="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Enter administrative password"
          />

          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '12px' }}
          >
            <Save size={18} /> {saving ? 'Saving updates...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </div>
  );
};

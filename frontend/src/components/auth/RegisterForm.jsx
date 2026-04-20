import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { Mail, Lock, User, UserPlus } from 'lucide-react';

const RegisterForm = ({ onSuccess }) => {
  const { register, loading, error, clearError } = useAuth();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [formError, setFormError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (formError) setFormError('');
    if (error) clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.email || !form.password || !form.confirmPassword) {
      setFormError('Please fill in all fields');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setFormError('Passwords do not match');
      return;
    }
    if (form.password.length < 8) {
      setFormError('Password must be at least 8 characters');
      return;
    }

    const result = await register({ username: form.username, email: form.email, password: form.password });
    if (result.success && onSuccess) onSuccess();
  };

  const displayError = formError || error;

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      {displayError && (
        <div style={styles.errorBanner}>
          <span style={styles.errorText}>{displayError}</span>
        </div>
      )}

      <Input
        label="Username"
        name="username"
        type="text"
        placeholder="johndoe"
        value={form.username}
        onChange={handleChange}
        icon={<User size={16} color="var(--text-muted)" />}
        required
        autoComplete="username"
      />

      <Input
        label="Email"
        name="email"
        type="email"
        placeholder="you@example.com"
        value={form.email}
        onChange={handleChange}
        icon={<Mail size={16} color="var(--text-muted)" />}
        required
        autoComplete="email"
      />

      <Input
        label="Password"
        name="password"
        type="password"
        placeholder="••••••••"
        value={form.password}
        onChange={handleChange}
        icon={<Lock size={16} color="var(--text-muted)" />}
        required
        autoComplete="new-password"
      />

      <Input
        label="Confirm Password"
        name="confirmPassword"
        type="password"
        placeholder="••••••••"
        value={form.confirmPassword}
        onChange={handleChange}
        icon={<Lock size={16} color="var(--text-muted)" />}
        required
        autoComplete="new-password"
      />

      <Button
        type="submit"
        loading={loading}
        icon={<UserPlus size={16} />}
        style={{ marginTop: '8px' }}
      >
        Create Account
      </Button>
    </form>
  );
};

const styles = {
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  errorBanner: {
    padding: '12px 16px',
    borderRadius: 'var(--radius-md)',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
  },
  errorText: {
    fontSize: '14px',
    color: '#dc2626',
  },
};

export default RegisterForm;
import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { Mail, Lock, LogIn } from 'lucide-react';

const LoginForm = () => {
  const { login, loading, error, clearError } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [formError, setFormError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (formError) setFormError('');
    if (error) clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setFormError('Please fill in all fields');
      return;
    }
    await login(form);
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
        autoComplete="current-password"
      />

      <Button
        type="submit"
        loading={loading}
        icon={<LogIn size={16} />}
        style={{ marginTop: '8px' }}
      >
        Sign In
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

export default LoginForm;
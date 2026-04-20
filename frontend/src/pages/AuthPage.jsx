import React, { useState } from 'react';
import LoginForm from '../components/auth/LoginForm';
import RegisterForm from '../components/auth/RegisterForm';
import ThemeToggle from '../components/ui/ThemeToggle';
import { ShieldCheck } from 'lucide-react';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div style={styles.container}>
      <div style={styles.topBar}>
        <ThemeToggle />
      </div>

      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logoWrap}>
            <ShieldCheck size={32} color="var(--accent-primary)" strokeWidth={1.5} />
          </div>
          <h1 style={styles.title}>SecureChat</h1>
          <p style={styles.subtitle}>End-to-end encrypted messaging</p>
        </div>

        <div style={styles.tabs}>
          <button
            style={{ ...styles.tab, ...(isLogin ? styles.tabActive : {}) }}
            onClick={() => setIsLogin(true)}
          >
            Sign In
          </button>
          <button
            style={{ ...styles.tab, ...(!isLogin ? styles.tabActive : {}) }}
            onClick={() => setIsLogin(false)}
          >
            Register
          </button>
        </div>

        {isLogin ? <LoginForm /> : <RegisterForm onSuccess={() => setIsLogin(true)} />}
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'var(--bg-secondary)',
    padding: '16px',
    position: 'relative',
  },
  topBar: {
    position: 'fixed',
    top: '16px',
    right: '16px',
  },
  card: {
    width: '100%',
    maxWidth: '440px',
    backgroundColor: 'var(--bg-primary)',
    borderRadius: 'var(--radius-xl)',
    padding: '40px',
    boxShadow: 'var(--shadow-lg)',
    border: '1px solid var(--border-color)',
  },
  header: {
    textAlign: 'center',
    marginBottom: '32px',
  },
  logoWrap: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '64px',
    height: '64px',
    borderRadius: 'var(--radius-lg)',
    backgroundColor: 'var(--accent-secondary)',
    marginBottom: '16px',
  },
  title: {
    fontSize: '24px',
    fontWeight: '700',
    color: 'var(--text-primary)',
    marginBottom: '4px',
    letterSpacing: '-0.5px',
  },
  subtitle: {
    fontSize: '14px',
    color: 'var(--text-muted)',
  },
  tabs: {
    display: 'flex',
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: 'var(--radius-md)',
    padding: '4px',
    marginBottom: '28px',
    gap: '4px',
  },
  tab: {
    flex: 1,
    padding: '8px 16px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '14px',
    fontWeight: '500',
    color: 'var(--text-secondary)',
    transition: 'all var(--transition)',
    background: 'transparent',
  },
  tabActive: {
    backgroundColor: 'var(--bg-primary)',
    color: 'var(--text-primary)',
    boxShadow: 'var(--shadow-sm)',
  },
};

export default AuthPage;
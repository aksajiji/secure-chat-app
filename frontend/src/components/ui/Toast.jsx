import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';

const icons = {
  success: <CheckCircle size={16} color="#22c55e" />,
  error: <XCircle size={16} color="#ef4444" />,
  info: <Info size={16} color="#3b82f6" />,
};

const colors = {
  success: '#22c55e',
  error: '#ef4444',
  info: '#3b82f6',
};

const Toast = ({ message, type = 'info' }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 10);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      style={{
        ...styles.toast,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(16px)',
        borderLeft: `3px solid ${colors[type]}`,
      }}
    >
      {icons[type]}
      <span style={styles.message}>{message}</span>
    </div>
  );
};

const styles = {
  toast: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px 16px',
    borderRadius: '10px',
    backgroundColor: 'var(--bg-primary)',
    boxShadow: 'var(--shadow-lg)',
    border: '1px solid var(--border-color)',
    minWidth: '240px',
    maxWidth: '360px',
    transition: 'opacity 200ms ease, transform 200ms ease',
  },
  message: {
    fontSize: '13px',
    color: 'var(--text-primary)',
    fontWeight: '500',
    flex: 1,
  },
};

export default Toast;
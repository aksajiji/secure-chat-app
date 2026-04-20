import React from 'react';
import Loader from './Loader';

const Button = ({
  children,
  type = 'button',
  loading = false,
  disabled = false,
  icon,
  variant = 'primary',
  onClick,
  style = {},
}) => {
  const isDisabled = disabled || loading;

  const variantStyles = {
    primary: {
      backgroundColor: 'var(--accent-primary)',
      color: '#ffffff',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: 'var(--text-secondary)',
      border: '1px solid var(--border-color)',
    },
  };

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        width: '100%',
        padding: '11px 20px',
        borderRadius: 'var(--radius-md)',
        fontSize: '14px',
        fontWeight: '600',
        border: 'none',
        transition: 'opacity var(--transition), background-color var(--transition)',
        opacity: isDisabled ? 0.6 : 1,
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        ...variantStyles[variant],
        ...style,
      }}
    >
      {loading ? <Loader size={16} color="#ffffff" /> : icon}
      {children}
    </button>
  );
};

export default Button;
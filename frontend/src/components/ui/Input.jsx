import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const Input = ({
  label,
  name,
  type = 'text',
  placeholder,
  value,
  onChange,
  icon,
  required,
  autoComplete,
  error,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div style={styles.wrapper}>
      {label && (
        <label htmlFor={name} style={styles.label}>
          {label}
          {required && <span style={styles.required}>*</span>}
        </label>
      )}
      <div style={styles.inputWrap}>
        {icon && <span style={styles.iconLeft}>{icon}</span>}
        <input
          id={name}
          name={name}
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          autoComplete={autoComplete}
          style={{
            ...styles.input,
            paddingLeft: icon ? '40px' : '14px',
            paddingRight: isPassword ? '40px' : '14px',
            borderColor: error ? 'var(--danger-color)' : 'var(--border-color)',
          }}
        />
        {isPassword && (
          <button
            type="button"
            style={styles.iconRight}
            onClick={() => setShowPassword((p) => !p)}
            tabIndex={-1}
          >
            {showPassword ? (
              <EyeOff size={16} color="var(--text-muted)" />
            ) : (
              <Eye size={16} color="var(--text-muted)" />
            )}
          </button>
        )}
      </div>
      {error && <span style={styles.errorText}>{error}</span>}
    </div>
  );
};

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '13px',
    fontWeight: '500',
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  required: {
    color: 'var(--danger-color)',
  },
  inputWrap: {
    position: 'relative',
  },
  iconLeft: {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    display: 'flex',
    alignItems: 'center',
    pointerEvents: 'none',
  },
  iconRight: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    display: 'flex',
    alignItems: 'center',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '2px',
  },
  input: {
    width: '100%',
    padding: '11px 14px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    fontSize: '14px',
    transition: 'border-color var(--transition), box-shadow var(--transition)',
    outline: 'none',
  },
  errorText: {
    fontSize: '12px',
    color: 'var(--danger-color)',
  },
};

export default Input;
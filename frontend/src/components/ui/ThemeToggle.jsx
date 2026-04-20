import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      style={styles.btn}
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? (
        <Sun size={18} color="var(--text-secondary)" />
      ) : (
        <Moon size={18} color="var(--text-secondary)" />
      )}
    </button>
  );
};

const styles = {
  btn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-secondary)',
    cursor: 'pointer',
    transition: 'background-color var(--transition), border-color var(--transition)',
    flexShrink: 0,
  },
};

export default ThemeToggle;
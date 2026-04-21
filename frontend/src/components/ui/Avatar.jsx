import React from 'react';

const COLORS = [
  '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b',
  '#10b981', '#ef4444', '#06b6d4', '#6366f1',
];

const getColor = (username) => {
  if (!username) return COLORS[0];
  return COLORS[username.charCodeAt(0) % COLORS.length];
};

const getInitials = (username) => {
  if (!username) return '?';
  return username.slice(0, 2).toUpperCase();
};

const Avatar = ({ username, size = 40, isOnline, src }) => {
  const color = getColor(username);
  const initials = getInitials(username);

  return (
    <div style={{ position: 'relative', flexShrink: 0, width: size, height: size }}>
      {src ? (
        <img
          src={src}
          alt={username}
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        <div
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            backgroundColor: color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            fontSize: size * 0.35,
            fontWeight: '700',
            letterSpacing: '-0.5px',
            userSelect: 'none',
          }}
        >
          {initials}
        </div>
      )}
      {isOnline !== undefined && (
        <span
          style={{
            position: 'absolute',
            bottom: 1,
            right: 1,
            width: size * 0.28,
            height: size * 0.28,
            borderRadius: '50%',
            backgroundColor: isOnline ? 'var(--online-color)' : 'var(--offline-color)',
            border: '2px solid var(--bg-primary)',
          }}
        />
      )}
    </div>
  );
};

export default Avatar;
import React from 'react';
import Avatar from '../ui/Avatar';
import { Menu } from 'lucide-react';

const Header = ({ selectedUser, isOnline, isTyping, onToggleSidebar }) => {
  const formatLastSeen = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const now = new Date();
    const diff = Math.floor((now - d) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return d.toLocaleDateString();
  };

  return (
    <header style={styles.header}>
      <button style={styles.menuBtn} onClick={onToggleSidebar}>
        <Menu size={20} color="var(--text-secondary)" />
      </button>

      <div style={styles.userInfo}>
        <Avatar username={selectedUser.username} size={38} isOnline={isOnline} />
        <div style={styles.textWrap}>
          <span style={styles.username}>{selectedUser.username}</span>
          <span style={styles.status}>
            {isTyping
              ? 'Typing...'
              : isOnline
              ? 'Online'
              : `Last seen ${formatLastSeen(selectedUser.lastSeen)}`}
          </span>
        </div>
      </div>
    </header>
  );
};

const styles = {
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '0 20px',
    height: 'var(--header-height)',
    backgroundColor: 'var(--bg-primary)',
    borderBottom: '1px solid var(--border-color)',
    flexShrink: 0,
    boxShadow: 'var(--shadow-sm)',
  },
  menuBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: 'var(--radius-md)',
    transition: 'background-color var(--transition)',
    flexShrink: 0,
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1,
  },
  textWrap: {
    display: 'flex',
    flexDirection: 'column',
  },
  username: {
    fontSize: '15px',
    fontWeight: '600',
    color: 'var(--text-primary)',
  },
  status: {
    fontSize: '12px',
    color: 'var(--text-muted)',
  },
};

export default Header;
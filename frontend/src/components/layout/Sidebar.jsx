import React, { useState } from 'react';
import UserList from '../chat/UserList';
import Avatar from '../ui/Avatar';
import ThemeToggle from '../ui/ThemeToggle';
import { useAuth } from '../../hooks/useAuth';
import { LogOut, ShieldCheck, Search, X } from 'lucide-react';

const Sidebar = ({ users, selectedUser, onSelectUser, onlineUsers, isOpen, currentUser }) => {
  const { logout } = useAuth();
  const [search, setSearch] = useState('');

  const filteredUsers = users.filter((u) =>
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <aside style={styles.sidebar}>
      <div style={styles.header}>
        <div style={styles.brand}>
          <ShieldCheck size={20} color="var(--accent-primary)" strokeWidth={1.5} />
          <span style={styles.brandName}>SecureChat</span>
        </div>
        <ThemeToggle />
      </div>

      <div style={styles.searchWrap}>
        <Search size={15} color="var(--text-muted)" style={styles.searchIcon} />
        <input
          style={styles.searchInput}
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button style={styles.clearBtn} onClick={() => setSearch('')}>
            <X size={14} color="var(--text-muted)" />
          </button>
        )}
      </div>

      <div style={styles.userListWrap}>
        <UserList
          users={filteredUsers}
          selectedUser={selectedUser}
          onSelectUser={onSelectUser}
          onlineUsers={onlineUsers}
        />
      </div>

      <div style={styles.footer}>
        <div style={styles.currentUser}>
          <Avatar username={currentUser?.username} size={36} />
          <div style={styles.userInfo}>
            <span style={styles.userName}>{currentUser?.username}</span>
            <span style={styles.userStatus}>Online</span>
          </div>
        </div>
        <button style={styles.logoutBtn} onClick={logout} title="Logout">
          <LogOut size={18} color="var(--text-secondary)" />
        </button>
      </div>
    </aside>
  );
};

const styles = {
  sidebar: {
    width: 'var(--sidebar-width)',
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    backgroundColor: 'var(--bg-primary)',
    borderRight: '1px solid var(--border-color)',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 20px',
    borderBottom: '1px solid var(--border-color)',
    height: 'var(--header-height)',
    flexShrink: 0,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  brandName: {
    fontSize: '17px',
    fontWeight: '700',
    color: 'var(--text-primary)',
    letterSpacing: '-0.3px',
  },
  searchWrap: {
    position: 'relative',
    padding: '12px 16px',
    borderBottom: '1px solid var(--border-color)',
    flexShrink: 0,
  },
  searchIcon: {
    position: 'absolute',
    left: '28px',
    top: '50%',
    transform: 'translateY(-50%)',
    pointerEvents: 'none',
  },
  searchInput: {
    width: '100%',
    padding: '9px 32px 9px 36px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    fontSize: '14px',
    transition: 'border-color var(--transition)',
  },
  clearBtn: {
    position: 'absolute',
    right: '28px',
    top: '50%',
    transform: 'translateY(-50%)',
    display: 'flex',
    alignItems: 'center',
    background: 'transparent',
  },
  userListWrap: {
    flex: 1,
    overflowY: 'auto',
  },
  footer: {
    padding: '12px 16px',
    borderTop: '1px solid var(--border-color)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexShrink: 0,
  },
  currentUser: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    overflow: 'hidden',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  userName: {
    fontSize: '14px',
    fontWeight: '600',
    color: 'var(--text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  userStatus: {
    fontSize: '12px',
    color: 'var(--online-color)',
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: 'var(--radius-md)',
    transition: 'background-color var(--transition)',
    flexShrink: 0,
  },
};

export default Sidebar;
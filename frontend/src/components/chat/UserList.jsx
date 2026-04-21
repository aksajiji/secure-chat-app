import React from 'react';
import Avatar from '../ui/Avatar';
import { Users, Search } from 'lucide-react';

const UserList = ({ users, selectedUser, onSelectUser, onlineUsers, isSearching, unreadCounts }) => {
  if (!users.length && isSearching) {
    return (
      <div style={styles.emptyWrap}>
        <Search size={24} color="var(--text-muted)" strokeWidth={1.5} />
        <p style={styles.emptyTitle}>No results</p>
      </div>
    );
  }

  if (!users.length) {
    return (
      <div style={styles.emptyWrap}>
        <Users size={24} color="var(--text-muted)" strokeWidth={1.5} />
        <p style={styles.emptyTitle}>No other users yet</p>
        <p style={styles.emptyText}>
          Register from another browser window or incognito tab to start chatting.
        </p>
      </div>
    );
  }

  const onlineList = users.filter((u) => onlineUsers[u._id]);
  const offlineList = users.filter((u) => !onlineUsers[u._id]);

  const renderUser = (user) => {
    const isSelected = selectedUser?._id === user._id;
    const isOnline = onlineUsers[user._id];
    const unread = unreadCounts?.[user._id] || 0;

    return (
      <li key={user._id}>
        <button
          style={{
            ...styles.item,
            backgroundColor: isSelected ? 'var(--bg-active)' : 'transparent',
          }}
          onClick={() => onSelectUser(user)}
        >
          <Avatar username={user.username} size={44} isOnline={isOnline} src={user.avatar} />
          <div style={styles.info}>
            <div style={styles.topRow}>
              <span style={styles.username}>{user.username}</span>
              {unread > 0 && (
                <span style={styles.badge}>{unread > 99 ? '99+' : unread}</span>
              )}
            </div>
            <span style={{ ...styles.statusText, color: isOnline ? 'var(--online-color)' : 'var(--text-muted)' }}>
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
        </button>
      </li>
    );
  };

  return (
    <ul style={styles.list}>
      {onlineList.length > 0 && (
        <>
          <li style={styles.sectionLabel}>
            <span style={styles.sectionLabelText}>Online — {onlineList.length}</span>
          </li>
          {onlineList.map(renderUser)}
        </>
      )}
      {offlineList.length > 0 && (
        <>
          <li style={styles.sectionLabel}>
            <span style={styles.sectionLabelText}>Offline — {offlineList.length}</span>
          </li>
          {offlineList.map(renderUser)}
        </>
      )}
    </ul>
  );
};

const styles = {
  list: { listStyle: 'none', padding: '4px 0 8px' },
  sectionLabel: { padding: '12px 16px 4px', listStyle: 'none' },
  sectionLabelText: {
    fontSize: '11px',
    fontWeight: '600',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  item: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 16px',
    border: 'none',
    textAlign: 'left',
    cursor: 'pointer',
    transition: 'background-color 150ms ease',
    fontFamily: 'inherit',
  },
  info: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' },
  topRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  username: {
    fontSize: '14px',
    fontWeight: '600',
    color: 'var(--text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  statusText: { fontSize: '12px' },
  badge: {
    minWidth: '20px',
    height: '20px',
    borderRadius: '10px',
    backgroundColor: 'var(--accent-primary)',
    color: '#fff',
    fontSize: '11px',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 5px',
    flexShrink: 0,
  },
  emptyWrap: {
    padding: '40px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
    textAlign: 'center',
  },
  emptyTitle: { fontSize: '15px', fontWeight: '600', color: 'var(--text-primary)' },
  emptyText: { fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5', maxWidth: '220px' },
};

export default UserList;
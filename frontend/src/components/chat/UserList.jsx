import React from 'react';
import Avatar from '../ui/Avatar';

const UserList = ({ users, selectedUser, onSelectUser, onlineUsers }) => {
  if (!users.length) {
    return (
      <div style={styles.empty}>
        <span style={styles.emptyText}>No users found</span>
      </div>
    );
  }

  return (
    <ul style={styles.list}>
      {users.map((user) => {
        const isSelected = selectedUser?._id === user._id;
        const isOnline = onlineUsers[user._id];

        return (
          <li key={user._id}>
            <button
              style={{
                ...styles.item,
                backgroundColor: isSelected ? 'var(--bg-active)' : 'transparent',
              }}
              onClick={() => onSelectUser(user)}
            >
              <Avatar username={user.username} size={44} isOnline={isOnline} />
              <div style={styles.info}>
                <div style={styles.row}>
                  <span style={styles.username}>{user.username}</span>
                  <span
                    style={{
                      ...styles.statusDot,
                      backgroundColor: isOnline ? 'var(--online-color)' : 'transparent',
                    }}
                  />
                </div>
                <span
                  style={{
                    ...styles.statusText,
                    color: isOnline ? 'var(--online-color)' : 'var(--text-muted)',
                  }}
                >
                  {isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
};

const styles = {
  list: {
    listStyle: 'none',
    padding: '8px 0',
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
    transition: 'background-color var(--transition)',
  },
  info: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  username: {
    fontSize: '14px',
    fontWeight: '600',
    color: 'var(--text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    flexShrink: 0,
  },
  statusText: {
    fontSize: '12px',
  },
  empty: {
    padding: '40px 16px',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: '14px',
    color: 'var(--text-muted)',
  },
};

export default UserList;
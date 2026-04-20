import React from 'react';
import { Check, CheckCheck } from 'lucide-react';

const MessageBubble = ({ message, isSent, showAvatar }) => {
  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  const StatusIcon = () => {
    if (!isSent) return null;
    if (message.status === 'read') {
      return <CheckCheck size={14} color="#60a5fa" />;
    }
    if (message.status === 'delivered') {
      return <CheckCheck size={14} color="rgba(255,255,255,0.6)" />;
    }
    return <Check size={14} color="rgba(255,255,255,0.6)" />;
  };

  return (
    <div style={{ ...styles.wrapper, justifyContent: isSent ? 'flex-end' : 'flex-start' }}>
      <div
        style={{
          ...styles.bubble,
          backgroundColor: isSent ? 'var(--bubble-sent)' : 'var(--bubble-received)',
          color: isSent ? 'var(--bubble-sent-text)' : 'var(--bubble-received-text)',
          borderRadius: isSent
            ? '18px 18px 4px 18px'
            : '18px 18px 18px 4px',
          alignSelf: isSent ? 'flex-end' : 'flex-start',
        }}
      >
        <p style={styles.content}>{message.content}</p>
        <div style={{ ...styles.meta, justifyContent: isSent ? 'flex-end' : 'flex-start' }}>
          <span
            style={{
              ...styles.time,
              color: isSent ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)',
            }}
          >
            {formatTime(message.createdAt)}
          </span>
          <StatusIcon />
        </div>
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    display: 'flex',
    marginBottom: '4px',
    paddingLeft: '4px',
    paddingRight: '4px',
  },
  bubble: {
    maxWidth: '68%',
    padding: '10px 14px',
    boxShadow: 'var(--shadow-sm)',
    wordBreak: 'break-word',
  },
  content: {
    fontSize: '14px',
    lineHeight: '1.5',
    whiteSpace: 'pre-wrap',
  },
  meta: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    marginTop: '4px',
  },
  time: {
    fontSize: '11px',
  },
};

export default MessageBubble;
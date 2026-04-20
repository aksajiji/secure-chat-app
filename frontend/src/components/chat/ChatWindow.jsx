import React, { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import Loader from '../ui/Loader';
import { MessageSquare } from 'lucide-react';

const ChatWindow = ({ messages, loading, currentUserId }) => {
  const bottomRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (loading) {
    return (
      <div style={styles.center}>
        <Loader />
      </div>
    );
  }

  if (!messages.length) {
    return (
      <div style={styles.center}>
        <MessageSquare size={32} color="var(--text-muted)" strokeWidth={1} />
        <p style={styles.emptyText}>No messages yet. Say hello!</p>
      </div>
    );
  }

  const groupedMessages = groupMessagesByDate(messages);

  return (
    <div ref={containerRef} style={styles.container}>
      {groupedMessages.map(({ date, msgs }) => (
        <div key={date}>
          <div style={styles.dateDivider}>
            <span style={styles.dateLabel}>{date}</span>
          </div>
          {msgs.map((message, idx) => {
            const isSent = message.sender === currentUserId || message.sender?._id === currentUserId;
            const prevMsg = msgs[idx - 1];
            const prevSender = prevMsg?.sender === currentUserId || prevMsg?.sender?._id === currentUserId;
            const showAvatar = !isSent && (idx === 0 || prevSender !== isSent);
            return (
              <MessageBubble
                key={message._id}
                message={message}
                isSent={isSent}
                showAvatar={showAvatar}
              />
            );
          })}
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
};

const groupMessagesByDate = (messages) => {
  const groups = {};
  messages.forEach((msg) => {
    const date = new Date(msg.createdAt);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let label;
    if (date.toDateString() === today.toDateString()) {
      label = 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      label = 'Yesterday';
    } else {
      label = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    }

    if (!groups[label]) groups[label] = [];
    groups[label].push(msg);
  });

  return Object.entries(groups).map(([date, msgs]) => ({ date, msgs }));
};

const styles = {
  container: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    backgroundColor: 'var(--bg-secondary)',
  },
  center: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    backgroundColor: 'var(--bg-secondary)',
  },
  emptyText: {
    fontSize: '14px',
    color: 'var(--text-muted)',
  },
  dateDivider: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '16px 0',
  },
  dateLabel: {
    fontSize: '12px',
    color: 'var(--text-muted)',
    backgroundColor: 'var(--bg-tertiary)',
    padding: '4px 12px',
    borderRadius: 'var(--radius-full)',
    fontWeight: '500',
  },
};

export default ChatWindow;
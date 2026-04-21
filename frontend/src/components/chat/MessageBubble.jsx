import React, { useState } from 'react';
import { Check, CheckCheck, Trash2, SmilePlus } from 'lucide-react';

const REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '👎'];

const MessageBubble = ({ message, isSent, onDelete, onReact }) => {
  const [showActions, setShowActions] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState(false);

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

  if (message.isDeleted) {
    return (
      <div style={{ ...styles.wrapper, justifyContent: isSent ? 'flex-end' : 'flex-start' }}>
        <div style={styles.deletedBubble}>
          <span style={styles.deletedText}>Message deleted</span>
        </div>
      </div>
    );
  }

  const groupedReactions = REACTIONS.reduce((acc, emoji) => {
    const count = (message.reactions || []).filter((r) => r.emoji === emoji).length;
    if (count > 0) acc.push({ emoji, count });
    return acc;
  }, []);

  const StatusIcon = () => {
    if (!isSent) return null;
    if (message.status === 'read') return <CheckCheck size={14} color="#60a5fa" />;
    if (message.status === 'delivered') return <CheckCheck size={14} color="rgba(255,255,255,0.6)" />;
    return <Check size={14} color="rgba(255,255,255,0.6)" />;
  };

  return (
    <div
      style={{ ...styles.wrapper, justifyContent: isSent ? 'flex-end' : 'flex-start' }}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => { setShowActions(false); setShowReactionPicker(false); }}
    >
      {/* Action buttons */}
      {showActions && (
        <div
          style={{
            ...styles.actions,
            order: isSent ? -1 : 1,
            flexDirection: isSent ? 'row' : 'row-reverse',
          }}
        >
          <button
            style={styles.actionBtn}
            onClick={() => setShowReactionPicker((p) => !p)}
            title="React"
          >
            <SmilePlus size={14} color="var(--text-muted)" />
          </button>
          {isSent && (
            <button
              style={styles.actionBtn}
              onClick={() => onDelete?.(message._id)}
              title="Delete"
            >
              <Trash2 size={14} color="var(--danger-color)" />
            </button>
          )}
        </div>
      )}

      {/* Reaction picker */}
      {showReactionPicker && (
        <div
          style={{
            ...styles.reactionPicker,
            [isSent ? 'right' : 'left']: '100%',
          }}
        >
          {REACTIONS.map((emoji) => (
            <button
              key={emoji}
              style={styles.reactionOption}
              onClick={() => {
                onReact?.(message._id, emoji);
                setShowReactionPicker(false);
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      <div style={styles.bubbleWrap}>
        {/* Message bubble */}
        <div
          style={{
            ...styles.bubble,
            backgroundColor: isSent ? 'var(--bubble-sent)' : 'var(--bubble-received)',
            color: isSent ? 'var(--bubble-sent-text)' : 'var(--bubble-received-text)',
            borderRadius: isSent ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
          }}
        >
          {message.messageType === 'image' ? (
            <img
              src={message.imageUrl}
              alt="shared"
              style={styles.image}
              onClick={() => window.open(message.imageUrl, '_blank')}
            />
          ) : (
            <p style={styles.content}>{message.content}</p>
          )}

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

        {/* Reactions display */}
        {groupedReactions.length > 0 && (
          <div
            style={{
              ...styles.reactionsBar,
              justifyContent: isSent ? 'flex-end' : 'flex-start',
            }}
          >
            {groupedReactions.map(({ emoji, count }) => (
              <button
                key={emoji}
                style={styles.reactionChip}
                onClick={() => onReact?.(message._id, emoji)}
              >
                {emoji} {count > 1 && <span style={styles.reactionCount}>{count}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '6px',
    marginBottom: '4px',
    paddingLeft: '4px',
    paddingRight: '4px',
    position: 'relative',
  },
  bubbleWrap: {
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '68%',
  },
  bubble: {
    padding: '10px 14px',
    boxShadow: 'var(--shadow-sm)',
    wordBreak: 'break-word',
  },
  content: {
    fontSize: '14px',
    lineHeight: '1.5',
    whiteSpace: 'pre-wrap',
    margin: 0,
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
  image: {
    maxWidth: '280px',
    maxHeight: '280px',
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'block',
    objectFit: 'cover',
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    marginBottom: '4px',
    position: 'relative',
  },
  actionBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '26px',
    height: '26px',
    borderRadius: '50%',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    cursor: 'pointer',
    transition: 'background-color 150ms ease',
  },
  reactionPicker: {
    position: 'absolute',
    bottom: '100%',
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
    borderRadius: '24px',
    padding: '6px 10px',
    display: 'flex',
    gap: '4px',
    boxShadow: 'var(--shadow-lg)',
    zIndex: 100,
  },
  reactionOption: {
    fontSize: '18px',
    padding: '4px',
    borderRadius: '50%',
    cursor: 'pointer',
    background: 'none',
    border: 'none',
    transition: 'transform 150ms ease',
    lineHeight: 1,
  },
  reactionsBar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px',
    marginTop: '4px',
  },
  reactionChip: {
    display: 'flex',
    alignItems: 'center',
    gap: '2px',
    padding: '2px 8px',
    borderRadius: '12px',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    fontSize: '13px',
    cursor: 'pointer',
    lineHeight: 1.4,
  },
  reactionCount: {
    fontSize: '11px',
    color: 'var(--text-secondary)',
    fontWeight: '600',
  },
  deletedBubble: {
    padding: '8px 14px',
    borderRadius: '12px',
    backgroundColor: 'var(--bg-tertiary)',
    border: '1px dashed var(--border-color)',
  },
  deletedText: {
    fontSize: '13px',
    color: 'var(--text-muted)',
    fontStyle: 'italic',
  },
};

export default MessageBubble;
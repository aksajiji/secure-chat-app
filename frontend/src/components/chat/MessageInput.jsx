import React, { useState, useRef, useCallback } from 'react';
import { Send } from 'lucide-react';

const MessageInput = ({ onSend, onTyping }) => {
  const [message, setMessage] = useState('');
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);
  const textareaRef = useRef(null);

  const handleChange = useCallback(
    (e) => {
      const value = e.target.value;
      setMessage(value);

      if (!isTypingRef.current && value.trim()) {
        isTypingRef.current = true;
        onTyping?.(true);
      }

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

      typingTimeoutRef.current = setTimeout(() => {
        if (isTypingRef.current) {
          isTypingRef.current = false;
          onTyping?.(false);
        }
      }, 1500);

      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
      }
    },
    [onTyping]
  );

  const handleSend = useCallback(() => {
    const trimmed = message.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setMessage('');
    if (isTypingRef.current) {
      isTypingRef.current = false;
      onTyping?.(false);
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [message, onSend, onTyping]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const canSend = message.trim().length > 0;

  return (
    <div style={styles.container}>
      <div style={styles.inner}>
        <textarea
          ref={textareaRef}
          style={styles.textarea}
          value={message}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message... (Enter to send)"
          rows={1}
          maxLength={5000}
        />
        <button
          style={{
            ...styles.sendBtn,
            backgroundColor: canSend ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
            cursor: canSend ? 'pointer' : 'not-allowed',
          }}
          onClick={handleSend}
          disabled={!canSend}
          aria-label="Send message"
        >
          <Send
            size={18}
            color={canSend ? '#ffffff' : 'var(--text-muted)'}
            strokeWidth={2}
          />
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '12px 20px',
    borderTop: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-primary)',
    flexShrink: 0,
  },
  inner: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '10px',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-xl)',
    padding: '8px 8px 8px 16px',
    transition: 'border-color var(--transition)',
  },
  textarea: {
    flex: 1,
    resize: 'none',
    border: 'none',
    background: 'transparent',
    color: 'var(--text-primary)',
    fontSize: '14px',
    lineHeight: '1.5',
    padding: '4px 0',
    maxHeight: '120px',
    overflowY: 'auto',
  },
  sendBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '38px',
    height: '38px',
    borderRadius: 'var(--radius-full)',
    flexShrink: 0,
    transition: 'background-color var(--transition)',
    border: 'none',
  },
};

export default MessageInput;
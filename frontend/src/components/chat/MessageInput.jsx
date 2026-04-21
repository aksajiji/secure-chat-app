import React, { useState, useRef, useCallback } from 'react';
import { Send, Image, X } from 'lucide-react';

const MessageInput = ({ onSend, onSendImage, onTyping }) => {
  const [message, setMessage] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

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
    if (imageFile) {
      onSendImage?.(imageFile);
      setImageFile(null);
      setImagePreview(null);
      return;
    }
    const trimmed = message.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setMessage('');
    if (isTypingRef.current) {
      isTypingRef.current = false;
      onTyping?.(false);
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }, [message, imageFile, onSend, onSendImage, onTyping]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    if (file.size > 5 * 1024 * 1024) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const canSend = message.trim().length > 0 || imageFile !== null;

  return (
    <div style={styles.container}>
      {imagePreview && (
        <div style={styles.imagePreviewWrap}>
          <img src={imagePreview} alt="preview" style={styles.imagePreview} />
          <button style={styles.clearImageBtn} onClick={clearImage}>
            <X size={14} color="#fff" />
          </button>
        </div>
      )}

      <div style={styles.inner}>
        <button
          style={styles.iconBtn}
          onClick={() => fileInputRef.current?.click()}
          title="Send image"
        >
          <Image size={18} color="var(--text-muted)" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleImageSelect}
        />

        {!imageFile && (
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
        )}

        {imageFile && !message && (
          <span style={styles.imageName}>{imageFile.name}</span>
        )}

        <button
          style={{
            ...styles.sendBtn,
            backgroundColor: canSend ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
            cursor: canSend ? 'pointer' : 'not-allowed',
          }}
          onClick={handleSend}
          disabled={!canSend}
        >
          <Send size={18} color={canSend ? '#ffffff' : 'var(--text-muted)'} strokeWidth={2} />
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
  imagePreviewWrap: {
    position: 'relative',
    display: 'inline-block',
    marginBottom: '8px',
  },
  imagePreview: {
    height: '80px',
    width: 'auto',
    borderRadius: '8px',
    display: 'block',
    objectFit: 'cover',
    border: '1px solid var(--border-color)',
  },
  clearImageBtn: {
    position: 'absolute',
    top: '-6px',
    right: '-6px',
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    backgroundColor: 'var(--danger-color)',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '8px',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-xl)',
    padding: '8px 8px 8px 12px',
  },
  iconBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    flexShrink: 0,
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    marginBottom: '3px',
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
    fontFamily: 'inherit',
    outline: 'none',
  },
  imageName: {
    flex: 1,
    fontSize: '13px',
    color: 'var(--text-secondary)',
    padding: '4px 0',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  sendBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '38px',
    height: '38px',
    borderRadius: 'var(--radius-full)',
    flexShrink: 0,
    transition: 'background-color 150ms ease',
    border: 'none',
  },
};

export default MessageInput;
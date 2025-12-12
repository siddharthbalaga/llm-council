import './ConfirmModal.css';

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger', // 'danger' | 'warning' | 'info'
  onConfirm,
  onCancel,
  isLoading = false,
}) {
  if (!isOpen) return null;

  const icons = {
    danger: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 9v4m0 4h.01M12 3c4.97 0 9 4.03 9 9s-4.03 9-9 9-9-4.03-9-9 4.03-9 9-9z" strokeLinecap="round"/>
      </svg>
    ),
    warning: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 9v4m0 4h.01M12 3L2 21h20L12 3z" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    info: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 16v-4m0-4h.01" strokeLinecap="round"/>
      </svg>
    ),
  };

  return (
    <div className="confirm-overlay" onClick={onCancel}>
      <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
        <div className={`confirm-icon ${variant}`}>
          {icons[variant]}
        </div>
        
        <h3 className="confirm-title">{title}</h3>
        <p className="confirm-message">{message}</p>
        
        <div className="confirm-actions">
          <button 
            className="confirm-btn cancel" 
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelText}
          </button>
          <button 
            className={`confirm-btn ${variant}`}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="btn-spinner" />
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// Inline Rename component used in lists
export function InlineRename({ value, onSave, onCancel }) {
  return (
    <input
      type="text"
      className="inline-rename-input"
      defaultValue={value}
      autoFocus
      onBlur={(e) => {
        const newValue = e.target.value.trim();
        if (newValue && newValue !== value) {
          onSave(newValue);
        } else {
          onCancel();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          const newValue = e.target.value.trim();
          if (newValue && newValue !== value) {
            onSave(newValue);
          } else {
            onCancel();
          }
        } else if (e.key === 'Escape') {
          onCancel();
        }
      }}
      onClick={(e) => e.stopPropagation()}
    />
  );
}


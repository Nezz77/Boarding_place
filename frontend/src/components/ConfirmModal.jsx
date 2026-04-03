import { motion, AnimatePresence } from 'framer-motion';

export default function ConfirmModal({ 
  show, 
  onClose, 
  onConfirm, 
  title = "Confirm Action", 
  message = "Are you sure you want to proceed?", 
  confirmText = "Confirm", 
  cancelText = "Cancel",
  isDestructive = false 
}) {
  return (
    <AnimatePresence>
      {show && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ position: 'absolute', inset: 0, background: 'rgba(5, 5, 5, 0.85)', backdropFilter: 'blur(12px)' }} 
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="glass-v3-3d"
            style={{ 
              maxWidth: '450px', width: '100%', padding: '2.5rem', 
              position: 'relative', zIndex: 1,
              borderTop: isDestructive ? '1.5px solid rgba(239, 68, 68, 0.5)' : '1.5px solid var(--primary)',
              boxShadow: isDestructive ? '0 0 50px rgba(239, 68, 68, 0.2)' : '0 0 50px rgba(139, 92, 246, 0.2)',
              borderRadius: 'var(--radius-xl)'
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                width: '64px', height: '64px', borderRadius: '50%', background: isDestructive ? 'rgba(239, 68, 68, 0.1)' : 'rgba(106, 28, 246, 0.1)',
                margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: isDestructive ? '1px solid rgba(239, 68, 68, 0.2)' : '1px solid rgba(139, 92, 246, 0.2)'
              }}>
                <span className="material-symbols-rounded" style={{ fontSize: '32px', color: isDestructive ? '#ef4444' : 'var(--primary)' }}>
                  {isDestructive ? 'delete_forever' : 'priority_high'}
                </span>
              </div>
              <h2 className="title-md" style={{ marginBottom: '0.75rem', fontFamily: 'var(--font-headline)', color: 'var(--on-surface)' }}>{title}</h2>
              <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '2rem' }}>{message}</p>
              
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button 
                  onClick={onClose}
                  className="btn" 
                  style={{ flex: 1, background: 'var(--surface-container-low)', color: 'var(--on-surface-variant)', border: '1px solid var(--glass-border)', justifyContent: 'center' }}
                >
                  {cancelText}
                </button>
                <button 
                  onClick={() => {
                    onConfirm();
                    onClose();
                  }}
                  className="btn" 
                  style={{ 
                    flex: 1, 
                    background: isDestructive ? 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)' : 'var(--gradient-hero)', 
                    color: 'white',
                    boxShadow: isDestructive ? '0 8px 32px rgba(239, 68, 68, 0.3)' : 'var(--shadow-primary-glow)',
                    justifyContent: 'center'
                  }}
                >
                  {confirmText}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

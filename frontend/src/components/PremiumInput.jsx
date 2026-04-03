export default function PremiumInput({ 
  label, 
  icon, 
  type = 'text', 
  name, 
  value, 
  onChange, 
  placeholder, 
  required = false, 
  rows = 1, 
  style = {},
  disabled = false,
  helperText,
  children // for password toggle etc.
}) {
  const isTextArea = rows > 1;
  const InputComponent = isTextArea ? 'textarea' : 'input';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', width: '100%', ...style }}>
      {label && <label className="input-label">{label}</label>}
      <div className="premium-input-container" style={{ 
        opacity: disabled ? 0.6 : 1,
        alignItems: isTextArea ? 'flex-start' : 'center',
        paddingTop: isTextArea ? '0.85rem' : '0'
      }}>
        {icon && (
          <span className="material-symbols-rounded premium-input-icon" style={{ 
            marginTop: isTextArea ? '4px' : '0'
          }}>
            {icon}
          </span>
        )}
        <InputComponent
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          rows={rows}
          disabled={disabled}
          className="premium-input"
          style={{ 
            resize: isTextArea ? 'vertical' : 'none',
            minHeight: isTextArea ? `${rows * 1.5}rem` : 'auto'
          }}
        />
        {children}
        {helperText && (
          <p style={{ 
            position: 'absolute',
            bottom: '0.4rem',
            right: '1rem',
            fontSize: '0.65rem', 
            color: 'var(--primary)', 
            marginTop: '0',
            lineHeight: 1.2,
            opacity: 0.7,
            fontWeight: 600,
            pointerEvents: 'none'
          }}>
            {helperText}
          </p>
        )}
      </div>
    </div>
  );
}

import React from 'react';

export const FormInput = ({ label, type = 'text', name, value, onChange, required = false, placeholder, error, textarea = false, ...props }) => {
  return (
    <div className="form-group">
      {label && (
        <label className="form-label" htmlFor={name}>
          {label} {required && <span className="text-danger" style={{ color: 'hsl(350, 89%, 60%)' }}>*</span>}
        </label>
      )}
      {textarea ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          className="form-input"
          style={{ minHeight: '100px', resize: 'vertical' }}
          {...props}
        />
      ) : (
        <input
          id={name}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          className="form-input"
          {...props}
        />
      )}
      {error && <span style={{ fontSize: '0.8rem', color: 'hsl(350, 89%, 60%)', marginTop: '4px', display: 'block' }}>{error}</span>}
    </div>
  );
};

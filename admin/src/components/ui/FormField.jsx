import React from 'react';

const FormField = ({ label, value, onChange, placeholder, type = 'text' }) => {
  return (
    <label className="block text-sm">
      <div className="text-sm text-muted-foreground mb-1">{label}</div>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded border border-border bg-background text-foreground"
      />
    </label>
  );
};

export default FormField;

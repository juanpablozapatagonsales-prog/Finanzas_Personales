export default function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  disabled,
  help,
}) {
  return (
    <div className="field">
      <label className="label" htmlFor={name}>
        {label}
      </label>
      <div className="control">
        <input
          id={name}
          className="input"
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={!disabled}
        />
      </div>
      {help && <p className="help fp-muted">{help}</p>}
    </div>
  );
}

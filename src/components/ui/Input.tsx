interface InputProps{
    label?: string,
    type?: 'text' | 'number' | 'password' | 'email' | 'date' | 'url' | 'radio' | 'checkbox',
    placeholder?: string,
    value?: string | number,
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void,
    onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void,
    onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void,
    checked?: boolean,
    error?: string,
    disabled?: boolean,
    required?: boolean,
    max?: string | number,
    className?:string,
    min?: number,
    maxLength?: number,
    rounded?: string,
    
}
function Input ({
    label,
    type = 'text',
    placeholder,
    value,
    onChange,
    onFocus,
    onBlur,
    checked,
    error,
    disabled = false,
    max,
    required = false,
    className = '',
    min =0,
    maxLength,
    rounded='rounded-md',
  }: InputProps) {
    return (
        <div className={`mb-4 `}>
      {label && (
        <label className="block text-sm font-medium  mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <input 
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        disabled={disabled}
        checked={checked}
        max={max}
        min={min}
        maxLength={maxLength}
        className={`${className}
          w-full px-3 py-2 border ${rounded} 
          ${error 
            ? 'border-red-500 focus:ring-red-500' 
            : ''
          }
          ${disabled 
            ? ' cursor-not-allowed text-gray-500' 
            : ''
          }
        `}
      />
      
      {error && (
        <p className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
    );
}
export default Input;
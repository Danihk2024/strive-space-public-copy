interface ButtonProps{
    //label: string,
    children?: React.ReactNode,
    type?: 'button' | 'submit' | 'reset',
    onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void,
    onMouseDown?: (e: React.MouseEvent<HTMLButtonElement>) => void,
    disabled?: boolean,
    className?: string,
    loading?: boolean,
    variant?: 'primary' | 'secondary' | 'danger' | 'empty',
    size?: 'small' | 'medium' | 'large'| 'empty',
    title?: string;
}
function Button ({
    children,
    type = 'button',
    onClick,
    onMouseDown,
    disabled = false,
    className = '',
    loading = false,
    variant = 'empty',
    size = 'empty',
    title,
}: ButtonProps) {
    const variantClasses = {
            primary: 'bg-blue-500 hover:bg-blue-600 text-white',
            secondary: 'bg-gray-500 hover:bg-gray-600 text-white',
            danger: 'bg-red-500 hover:bg-red-600 text-white',
            empty: ' ',
        };
        const sizeClasses = {
            small: 'px-2 py-1 text-sm',
            medium: 'px-4 py-2 text-base',
            large: 'px-6 py-3 text-lg',
            empty: '',
        };
    return(
        
        <button
        title={title}
            type={type}
            onClick={onClick}
            onMouseDown={onMouseDown}
            disabled={disabled}
            className={`
                ${variantClasses[variant]}
                ${sizeClasses[size]}
                ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-80'}
                ${className}
                 focus:outline-none focus:ring-2 focus:ring-blue-500
                `}>
                    {loading ? (
        <span className="flex items-center gap-2">
          
          Loading...
        </span>
      ) : (
        children  // ← ADDED
      )}
                </button>
    );
}
export default Button;
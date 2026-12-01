interface CardProps {
    children?: React.ReactNode,
    title?: string,
    className?: string,
    imgUrl?: string,
    text?: string,
    variant?: 'normal' | 'danger' | 'highlight',
}
function Card ( {
    children,
    title,
    className = '',
    imgUrl,
    text,
    variant = 'normal',
    ...props
}: CardProps) {
    const variantClasses = {
        normal: 'bg-[#1a1a2e] text-white',
        danger: '  ',
        highlight: 'bg-yellow-50 border-yellow-300',
    };
    if(variant === 'danger'){
        return (<div 
        {...props}
        className={` 
            ${className} 
         rounded-lg shadow-md  border-solid border-gray-200 bg-red-500/20 border-2 border-red-500`}
        >
{imgUrl && (
        <img
          src={imgUrl}
          alt={title}
          className="w-full h-48 object-cover rounded-t-lg shadow-md"
        />
      )}
      <div className="p-6  space-y-4 ">

                    <h2 className="text-xl font-semibold text-white">
                    {title}
                    </h2>
                    {text && (
                        <p className={` ${variantClasses[variant]}`}>
                            {text}
                        </p>
                    )}
    
          {children}
                    </div>
        </div>);
    }
    return(
        <div 
        {...props}
        className={` 
            ${className} 
         rounded-lg shadow-md  border-solid border-gray-200 bg-[#1a1a2e]`}
        >
{imgUrl && (
        <img
          src={imgUrl}
          alt={title}
          className="w-full h-48 object-cover rounded-t-lg shadow-md"
        />
      )}
      <div className="p-6  space-y-4 ">

                    <h2 className="text-xl font-semibold text-white border-b-2 border-gray-700 pb-2">
                    {title}
                    </h2>
                    {text && (
                        <p className={` ${variantClasses[variant]}`}>
                            {text}
                        </p>
                    )}
    
          {children}
                    </div>
        </div>);
}
export default Card;
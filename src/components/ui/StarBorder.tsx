// src/components/ui/StarBorder.tsx - FIXED VERSION
import React from "react";

type StarBorderProps = {
  className?: string;
  children: React.ReactNode;
  color?: string;      // border glow color
  speed?: string;      // animation speed (e.g. "4s", "8s")
  thickness?: number;  // border thickness in px
};

const StarBorder: React.FC<StarBorderProps> = ({
  className = "",
  color = "white",
  speed = "6s",
  thickness = 2,
  children,
}) => {
  return (
    <div 
      className={`relative inline-block rounded-full ${className}`}
      style={{ padding: `${thickness}px` }}
    >
      {/* Animated rotating border */}
      <span
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background: `conic-gradient(from 0deg, ${color}, transparent 30%, transparent 60%, ${color} 90%)`,
          animation: `star-border ${speed} linear infinite`,
        }}
      />
      
      {/* Content wrapper with background to cover the border center */}
      <div className="relative z-10 rounded-full bg-transparent">
        {children}
      </div>
    </div>
  );
};

export default StarBorder;




// tailwind.config.js
// module.exports = {
//   theme: {
//     extend: {
//       animation: {
//         'star-movement-bottom': 'star-movement-bottom linear infinite alternate',
//         'star-movement-top': 'star-movement-top linear infinite alternate',
//       },
//       keyframes: {
//         'star-movement-bottom': {
//           '0%': { transform: 'translate(0%, 0%)', opacity: '1' },
//           '100%': { transform: 'translate(-100%, 0%)', opacity: '0' },
//         },
//         'star-movement-top': {
//           '0%': { transform: 'translate(0%, 0%)', opacity: '1' },
//           '100%': { transform: 'translate(100%, 0%)', opacity: '0' },
//         },
//       },
//     },
//   }
// }

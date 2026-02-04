
import React from 'react';

interface CalculatorButtonProps {
  label: string;
  onClick: () => void;
  className?: string;
  variant?: 'number' | 'operator' | 'action' | 'equal';
}

const CalculatorButton: React.FC<CalculatorButtonProps> = ({ 
  label, 
  onClick, 
  className = "", 
  variant = 'number' 
}) => {
  const baseStyles = "flex items-center justify-center text-xl font-medium rounded-2xl transition-all duration-200 active:scale-95 select-none h-16 sm:h-20";
  
  const variants = {
    number: "bg-slate-800/50 hover:bg-slate-700/50 text-slate-200",
    operator: "bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-400 font-bold",
    action: "bg-rose-500/10 hover:bg-rose-500/20 text-rose-400",
    equal: "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30"
  };

  return (
    <button 
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${className}`}
    >
      {label}
    </button>
  );
};

export default CalculatorButton;

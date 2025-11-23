import React from 'react';
import { cn } from '@/lib/utils/cn';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    const variants: Record<string, string> = {
      default: 'bg-gray-100 text-gray-800',
      success: 'bg-[#FFE135]/20 text-[#FF6B35]',
      warning: 'bg-[#FFB84D]/20 text-[#FF6B35]',
      danger: 'bg-[#DC143C]/20 text-[#DC143C]',
      info: 'bg-[#FF7F50]/20 text-[#FF6B35]',
    };
    
    return (
      <span
        ref={ref}
        className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', variants[variant], className)}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';


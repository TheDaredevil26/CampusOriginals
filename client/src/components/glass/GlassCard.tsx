import React from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'card' | 'raised' | 'floating' | 'dark';
  children: React.ReactNode;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  variant = 'card',
  className = '',
  children,
  ...rest
}) => {
  const variantClass =
    variant === 'raised'
      ? 'glass-raised'
      : variant === 'floating'
      ? 'glass-floating'
      : variant === 'dark'
      ? 'glass-dark'
      : 'glass-card';

  return (
    <div className={`${variantClass} ${className}`} {...rest}>
      {children}
    </div>
  );
};

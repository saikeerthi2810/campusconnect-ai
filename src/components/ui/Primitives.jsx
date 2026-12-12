import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export function Badge({ children, variant = 'neutral', className = '' }) {
  const variants = {
    neutral: 'bg-[#172940] text-[#CBD5E1] border-[#2C4666]',
    teal: 'bg-[#133840] text-[#5EEAD4] border-[#1F5E66]',
    navy: 'bg-[#1E3A5F] text-[#E2E8F0] border-[#335C8E]',
    emerald: 'bg-[#10332A] text-[#34D399] border-[#1D6B53]',
    amber: 'bg-[#33250B] text-[#FBBF24] border-[#6B4C12]',
    red: 'bg-[#3B1519] text-[#F87171] border-[#7F2930]',
    demo: 'bg-[#15253B] text-[#94A3B8] border-[#2C4666]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        variants[variant] || variants.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  onClick,
  ...props
}) {
  const variants = {
    primary:
      'bg-[#1E3A5F] text-white hover:bg-[#274B7A] shadow-sm border border-[#335C8E]',
    teal:
      'bg-[#168B8A] text-white hover:bg-[#1AA19F] shadow-sm border border-[#22A8A6]/40',
    secondary:
      'bg-[#172940] text-[#E2E8F0] border border-[#2C4666] hover:bg-[#1E3552] hover:border-[#3E618A]',
    ghost:
      'bg-transparent text-[#CBD5E1] hover:bg-[#172940] hover:text-white border border-transparent',
    danger:
      'bg-[#C93B3B] text-white hover:bg-[#DC4B4B] shadow-sm border border-[#F87171]/30',
    amber:
      'bg-[#D98A1C] text-white hover:bg-[#E69B2E] shadow-sm border border-[#FBBF24]/30',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-[10px]',
    md: 'px-4 py-2.5 text-sm rounded-[11px]',
    lg: 'px-5 py-3 text-sm rounded-[12px]',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        variants[variant] || variants.primary
      } ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Modal({ isOpen, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-[3px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={`relative z-10 w-full ${maxWidth} bg-[#122033] border border-[#243B55] rounded-[18px] shadow-2xl overflow-hidden text-[#F1F5F9]`}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#243B55]">
              <div>
                <h2 id="modal-title" className="text-lg font-semibold text-[#F1F5F9]">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-sm text-[#94A3B8] mt-0.5">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-[#172940] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function SkeletonCard() {
  return (
    <div className="cc-card p-5 animate-pulse space-y-3">
      <div className="h-4 w-1/3 bg-[#243B55] rounded" />
      <div className="h-3 w-2/3 bg-[#172940] rounded" />
      <div className="h-3 w-1/2 bg-[#172940] rounded" />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="cc-card p-10 text-center flex flex-col items-center justify-center">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#133840] text-[#5EEAD4] border border-[#1F5E66] flex items-center justify-center mb-4">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-[#F1F5F9]">{title}</h3>
      <p className="text-sm text-[#94A3B8] mt-1 max-w-md">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

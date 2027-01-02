import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';

interface LucideActionButtonProps {
  onClick: () => Promise<void> | void;
  idleIcon: React.ReactNode;
  idleLabel: string;
  doneLabel?: string;
  className?: string;
  disabled?: boolean;
}

/**
 * Vector micro-interaction button inspired by Lucide morph states:
 * idle icon -> progress spinner -> checkmark confirmation right in place.
 */
export const LucideActionButton: React.FC<LucideActionButtonProps> = ({
  onClick,
  idleIcon,
  idleLabel,
  doneLabel = 'Done',
  className = '',
  disabled = false,
}) => {
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle');

  const handlePress = async () => {
    if (disabled || state === 'loading') return;
    setState('loading');
    try {
      await onClick();
      setState('done');
      window.setTimeout(() => setState('idle'), 1400);
    } catch {
      setState('idle');
    }
  };

  return (
    <button
      type="button"
      onClick={handlePress}
      disabled={disabled || state === 'loading'}
      className={`inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 ${className}`}
    >
      {state === 'loading' ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : state === 'done' ? (
        <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="inline-flex">
          <Check className="h-3.5 w-3.5 text-[#2DD4BF]" />
        </motion.span>
      ) : (
        idleIcon
      )}
      <span>{state === 'done' ? doneLabel : idleLabel}</span>
    </button>
  );
};

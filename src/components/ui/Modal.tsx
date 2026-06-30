'use client';

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  footer,
  className,
}: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div
        className={cn(
          'bg-[#1e1f20] border border-[#3c3f43] rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200',
          className
        )}
      >
        <div className="px-6 py-4 border-b border-[#3c3f43]">
          <h3 className="text-lg font-medium text-[#e3e3e3]">{title}</h3>
        </div>
        <div className="p-6 text-[#9aa0a6] text-sm">
          {children}
        </div>
        {footer && (
          <div className="px-6 py-4 bg-[#2a2b2d] border-t border-[#3c3f43] flex justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

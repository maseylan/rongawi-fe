'use client';

import { useRef, useEffect, KeyboardEvent, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { cn } from '@/lib/utils';
import { SendHorizonal, Square, Paperclip, X, FileText, Mic } from 'lucide-react';

const messageSchema = z.object({
  message: z.string().min(1).max(4000)
});
type MessageForm = z.infer<typeof messageSchema>;

interface InputAreaProps {
  onSend: (message: string, files?: File[]) => void;
  onStop: () => void;
  isStreaming: boolean;
  disabled?: boolean;
}

export default function InputArea({ onSend, onStop, isStreaming, disabled }: InputAreaProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);

  const { register, handleSubmit, reset, watch, formState } = useForm<MessageForm>({
    resolver: zodResolver(messageSchema),
    defaultValues: { message: '' }
  });

  const { ref: registerRef, ...registerProps } = register('message');
  const messageValue = watch('message');

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [messageValue]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    setAttachedFiles(prev => [...prev, ...picked].slice(0, 5));
    e.target.value = '';
  };

  const doSubmit = ({ message }: MessageForm) => {
    const filesToSend = attachedFiles.length > 0 ? [...attachedFiles] : undefined;
    onSend(message, filesToSend);
    reset();
    setAttachedFiles([]);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(doSubmit)();
    }
  };

  const hasContent = formState.isValid || attachedFiles.length > 0;

  return (
    <div className="w-full">
      {/* File previews */}
      {attachedFiles.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {attachedFiles.map((file, i) => (
            <div
              key={i}
              className="flex items-center gap-2 bg-[#2a2b2d] border border-[#3c3f43] rounded-xl px-3 py-1.5 text-xs"
            >
              <FileText size={13} className="text-[#8ab4f8] flex-shrink-0" />
              <span className="text-[#e3e3e3] max-w-32 truncate">{file.name}</span>
              <span className="text-[#6b7280]">{(file.size / 1024).toFixed(0)}KB</span>
              <button
                type="button"
                onClick={() => setAttachedFiles(prev => prev.filter((_, j) => j !== i))}
                className="text-[#6b7280] hover:text-[#e3e3e3] transition-colors ml-0.5"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input container — Gemini pill style */}
      <form onSubmit={handleSubmit(doSubmit)}>
        <div className={cn(
          'relative flex flex-col rounded-3xl border transition-colors',
          'bg-[#1e1f20] border-[#3c3f43]',
          'focus-within:border-[#8ab4f8]/50'
        )}>
          {/* Textarea */}
          <textarea
            {...registerProps}
            ref={el => {
              registerRef(el);
              (textareaRef as React.MutableRefObject<HTMLTextAreaElement | null>).current = el;
            }}
            rows={1}
            placeholder="Tanya Rongawi AI..."
            disabled={disabled || isStreaming}
            onKeyDown={handleKeyDown}
            className={cn(
              'w-full bg-transparent px-4 md:px-5 pt-4 pb-2 text-sm text-[#e3e3e3]',
              'placeholder:text-[#6b7280] resize-none outline-none',
              'max-h-40 disabled:opacity-50'
            )}
          />

          {/* Bottom bar */}
          <div className="flex items-center justify-between px-3 pb-3 pt-1">
            <div className="flex items-center gap-1">
              {/* Attach file */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={disabled || isStreaming}
                className="p-2 rounded-full text-[#9aa0a6] hover:text-[#e3e3e3] hover:bg-[#2a2b2d] transition-colors disabled:opacity-40 cursor-pointer"
                title="Lampirkan file"
              >
                <Paperclip size={18} />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.txt,.csv,.docx,image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <div className="flex items-center gap-2">
              {/* Stop button */}
              {isStreaming && (
                <button
                  type="button"
                  onClick={onStop}
                  className="p-2 rounded-full text-[#9aa0a6] hover:text-[#e3e3e3] hover:bg-[#2a2b2d] transition-colors cursor-pointer"
                  title="Stop"
                >
                  <Square size={18} />
                </button>
              )}

              {/* Send button */}
              <button
                type="submit"
                disabled={!hasContent || isStreaming || disabled}
                className={cn(
                  'size-9 rounded-full flex items-center justify-center transition-all cursor-pointer',
                  hasContent && !isStreaming && !disabled
                    ? 'bg-[#8ab4f8] hover:bg-[#aecbfa] text-[#131314]'
                    : 'bg-[#2a2b2d] text-[#6b7280] cursor-not-allowed'
                )}
              >
                <SendHorizonal size={16} />
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
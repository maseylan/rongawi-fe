'use client';

import { useState, useRef, useEffect } from 'react';
import { AIProvider, ModelVersion } from '@/types';
import { useModels } from '@/hooks/useChat';
import { useChatStore } from '@/store/chatStore';
import { cn } from '@/lib/utils';
import { ChevronDown, Check } from 'lucide-react';

interface ModelSelectorProps {
  disabled?: boolean;
}

const providerStyle: Record<AIProvider, { dot: string; active: string }> = {
  claude: { dot: 'bg-[#c084fc]', active: 'text-[#c084fc] border-[#c084fc]/40 bg-[#c084fc]/10' },
  gemini: { dot: 'bg-[#8ab4f8]', active: 'text-[#8ab4f8] border-[#8ab4f8]/40 bg-[#8ab4f8]/10' },
};

export default function ModelSelector({
  disabled
}: ModelSelectorProps) {
  const { data, isLoading } = useModels();
  const { selectedModel, selectedVersion, setSelectedModel, setSelectedVersion } = useChatStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (isLoading || !data) return null;

  const providers: AIProvider[] = ['claude', 'gemini'];
  const versions = Object.entries(data.models[selectedModel]) as [string, string][];

  return (
    <div className="flex items-center gap-2 flex-wrap justify-center">
      {/* Provider tabs */}
      <div className="flex rounded-full border border-[#3c3f43] overflow-hidden bg-[#1e1f20]">
        {providers.map(p => {
          const style = providerStyle[p];
          const isActive = selectedModel === p;
          return (
            <button
              key={p}
              type="button"
              disabled={disabled}
              onClick={() => {
                console.log('[ModelSelector] switching to:', p, 'version:', data.defaults[p]);
                setSelectedModel(p);
                setSelectedVersion(data.defaults[p]);
              }}
              className={cn(
                'flex items-center gap-2 px-4 py-1.5 text-xs font-medium transition-all cursor-pointer disabled:cursor-not-allowed',
                isActive
                  ? style.active
                  : 'text-[#9aa0a6] hover:text-[#e3e3e3]'
              )}
            >
              <span className={cn('size-2 rounded-full', style.dot)} />
              <span className="capitalize">{p}</span>
            </button>
          );
        })}
      </div>

      {/* Custom version dropdown */}
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          disabled={disabled}
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className={cn(
            'flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full text-xs',
            'bg-[#1e1f20] border border-[#3c3f43] text-[#9aa0a6]',
            'hover:border-[#8ab4f8]/50 hover:text-[#e3e3e3]',
            'focus:outline-none focus:border-[#8ab4f8]/50',
            'transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
            dropdownOpen && 'border-[#8ab4f8]/50 text-[#e3e3e3]'
          )}
        >
          <span>{versions.find(([v]) => v === selectedVersion)?.[1]?.split('—')[0].trim() ?? selectedVersion}</span>
          <ChevronDown
            size={12}
            className={cn('text-[#6b7280] transition-transform', dropdownOpen && 'rotate-180')}
          />
        </button>

        {dropdownOpen && (
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 min-w-[180px] rounded-xl border border-[#3c3f43] bg-[#1e1f20] shadow-lg shadow-black/40 overflow-hidden z-50">
            {versions.map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setSelectedVersion(value as ModelVersion);
                  setDropdownOpen(false);
                }}
                className={cn(
                  'w-full flex items-center justify-between gap-2 px-3 py-2 text-xs text-left transition-colors cursor-pointer',
                  selectedVersion === value
                    ? 'bg-[#8ab4f8]/10 text-[#8ab4f8]'
                    : 'text-[#9aa0a6] hover:bg-[#282a2c] hover:text-[#e3e3e3]'
                )}
              >
                <span>{(label as string).split('—')[0].trim()}</span>
                {selectedVersion === value && <Check size={12} />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

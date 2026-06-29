'use client';

import { AIProvider, ModelVersion } from '@/types';
import { useModels } from '@/hooks/useChat';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';

interface ModelSelectorProps {
  selectedModel: AIProvider;
  selectedVersion: ModelVersion;
  onModelChange: (model: AIProvider) => void;
  onVersionChange: (version: ModelVersion) => void;
  disabled?: boolean;
}

const providerStyle: Record<AIProvider, { dot: string; active: string }> = {
  claude: { dot: 'bg-[#c084fc]', active: 'text-[#c084fc] border-[#c084fc]/40 bg-[#c084fc]/10' },
  gemini: { dot: 'bg-[#8ab4f8]', active: 'text-[#8ab4f8] border-[#8ab4f8]/40 bg-[#8ab4f8]/10' },
};

export default function ModelSelector({
  selectedModel,
  selectedVersion,
  onModelChange,
  onVersionChange,
  disabled
}: ModelSelectorProps) {
  const { data, isLoading } = useModels();
  if (isLoading || !data) return null;

  const providers: AIProvider[] = ['claude', 'gemini'];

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
              disabled={disabled}
              onClick={() => {
                onModelChange(p);
                onVersionChange(data.defaults[p]);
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

      {/* Version dropdown */}
      <div className="relative">
        <select
          disabled={disabled}
          value={selectedVersion}
          onChange={e => onVersionChange(e.target.value as ModelVersion)}
          className={cn(
            'appearance-none flex items-center gap-2 pl-3 pr-8 py-1.5 rounded-full text-xs',
            'bg-[#1e1f20] border border-[#3c3f43] text-[#9aa0a6]',
            'hover:border-[#8ab4f8]/50 hover:text-[#e3e3e3]',
            'focus:outline-none focus:border-[#8ab4f8]/50',
            'transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
          )}
        >
          {Object.entries(data.models[selectedModel]).map(([value, label]) => (
            <option key={value} value={value} className="bg-[#1e1f20]">
              {(label as string).split('—')[0].trim()}
            </option>
          ))}
        </select>
        <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6b7280] pointer-events-none" />
      </div>
    </div>
  );
}
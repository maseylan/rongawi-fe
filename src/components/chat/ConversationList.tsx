'use client';

import { useRouter, usePathname } from 'next/navigation';
import { Pencil, Trash2, Settings, LogOut } from 'lucide-react';
import { useConversations, useDeleteConversation } from '@/hooks/useChat';
import { useLogout } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import { truncate, formatTime } from '@/lib/utils';
import { cn } from '@/lib/utils';

const providerColor: Record<string, string> = {
  claude: 'bg-[#c084fc]',
  gemini: 'bg-[#8ab4f8]',
};

export default function ConversationList() {
  const router = useRouter();
  const pathname = usePathname();
  const logout = useLogout();
  const { user } = useAuthStore();
  const { data: conversations, isLoading } = useConversations();
  const { mutate: deleteConversation } = useDeleteConversation();

  return (
    <aside className="w-72 flex flex-col h-full bg-[#131314] border-r border-[#3c3f43]/40">

      {/* Logo + New Chat */}
      <div className="px-4 pt-5 pb-3">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-5 px-1">
          <div className="size-8 rounded-full bg-gradient-to-br from-[#8ab4f8] via-[#c084fc] to-[#f472b6] flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">AI</span>
          </div>
          <span className="text-[#e3e3e3] font-medium text-sm">Rongawi AI</span>
        </div>

        {/* New Chat button */}
        <button
          onClick={() => router.push('/chat')}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#2a2b2d] hover:bg-[#35363a] text-[#e3e3e3] text-sm font-medium transition-colors cursor-pointer"
        >
          <Pencil size={16} className="text-[#9aa0a6]" />
          Chat Baru
        </button>
      </div>

      {/* Recents label */}
      <div className="px-5 py-2">
        <span className="text-xs font-medium text-[#9aa0a6] uppercase tracking-wider">Terbaru</span>
      </div>

      {/* Conversation list */}
      <div className="flex-1 overflow-y-auto px-2 space-y-0.5 scrollbar-thin scrollbar-thumb-[#3c3f43] scrollbar-track-transparent">
        {isLoading ? (
          <div className="space-y-1 px-2 pt-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-9 rounded-full bg-[#1e1f20] animate-pulse" />
            ))}
          </div>
        ) : !conversations?.length ? (
          <p className="text-sm text-[#6b7280] text-center py-8 px-4">
            Belum ada percakapan
          </p>
        ) : (
          conversations.map(conv => {
            const isActive = pathname === `/chat/${conv._id}`;
            return (
              <div
                key={conv._id}
                onClick={() => router.push(`/chat/${conv._id}`)}
                className={cn(
                  'group flex items-center gap-2 px-3 py-2 rounded-full cursor-pointer transition-colors text-sm',
                  isActive
                    ? 'bg-[#2a2b2d] text-[#e3e3e3]'
                    : 'text-[#9aa0a6] hover:bg-[#1e1f20] hover:text-[#e3e3e3]'
                )}
              >
                {/* Provider dot */}
                <span className={cn('size-2 rounded-full flex-shrink-0', providerColor[conv.model] ?? 'bg-gray-500')} />

                {/* Title */}
                <span className="flex-1 truncate">{truncate(conv.title, 28)}</span>

                {/* Delete — show on hover */}
                <button
                  onClick={e => {
                    e.stopPropagation();
                    if (confirm('Hapus percakapan ini?')) {
                      deleteConversation(conv._id);
                      if (isActive) router.push('/chat');
                    }
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded-full hover:bg-[#3c3f43] text-[#9aa0a6] hover:text-red-400 transition-all flex-shrink-0"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom — user info */}
      <div className="p-3 border-t border-[#3c3f43]/40 space-y-1">
        <button
          className="w-full flex items-center gap-3 px-3 py-2 rounded-full text-sm text-[#9aa0a6] hover:bg-[#1e1f20] hover:text-[#e3e3e3] transition-colors cursor-pointer"
        >
          <Settings size={16} />
          <span>Pengaturan</span>
        </button>

        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-full text-sm text-[#9aa0a6] hover:bg-[#1e1f20] hover:text-red-400 transition-colors cursor-pointer"
        >
          <LogOut size={16} />
          <span>Keluar</span>
        </button>

        {/* User avatar */}
        <div className="flex items-center gap-3 px-3 py-2 mt-1">
          <div className="size-8 rounded-full bg-[#8ab4f8] flex items-center justify-center text-[#131314] text-xs font-bold flex-shrink-0">
            {user?.email?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <span className="text-xs text-[#9aa0a6] truncate">{user?.email}</span>
        </div>
      </div>
    </aside>
  );
}
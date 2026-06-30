'use client';

import { useRouter, usePathname } from 'next/navigation';
import { Pencil, Trash2, Settings, LogOut, PanelLeftClose, PanelLeftOpen, Loader2, Menu } from 'lucide-react';
import { useConversations, useDeleteConversation } from '@/hooks/useChat';
import { useLogout } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import { truncate } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';

const providerColor: Record<string, string> = {
  claude: 'bg-[#c084fc]',
  gemini: 'bg-[#8ab4f8]',
};

export default function ConversationList() {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: string | null }>({
    isOpen: false,
    id: null,
  });
  const [logoutModal, setLogoutModal] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const logout = useLogout();
  const { user } = useAuthStore();
  const { processingConversations } = useChatStore();
  const { data: conversations, isLoading } = useConversations();
  const { mutate: deleteConversation } = useDeleteConversation();

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    if (isMobile) setIsCollapsed(true);
  }, [pathname, isMobile]);

  const sidebarOpen = isMobile ? !isCollapsed : !isCollapsed;

  const closeSidebar = () => setIsCollapsed(true);

  const groupedConversations = conversations ? conversations.reduce((acc, conv) => {
    const date = new Date(conv.updatedAt);
    const now = new Date();
    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);

    let label = '';
    if (date.toDateString() === now.toDateString()) {
      label = 'Hari Ini';
    } else if (date.toDateString() === yesterday.toDateString()) {
      label = 'Kemarin';
    } else {
      label = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    }

    if (!acc[label]) {
      acc[label] = [];
    }
    acc[label].push(conv);
    return acc;
  }, {} as Record<string, typeof conversations>) : {};

  const sortedGroupLabels = conversations
    ? [...new Set(conversations.map(conv => {
        const date = new Date(conv.updatedAt);
        const now = new Date();
        const yesterday = new Date();
        yesterday.setDate(now.getDate() - 1);
        if (date.toDateString() === now.toDateString()) return 'Hari Ini';
        if (date.toDateString() === yesterday.toDateString()) return 'Kemarin';
        return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
      }))]
    : [];

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setIsCollapsed(false)}
        className="fixed top-3 left-3 z-50 md:hidden p-2 rounded-full bg-[#2a2b2d] text-[#9aa0a6] hover:text-[#e3e3e3] border border-[#3c3f43]/40 transition-colors"
        title="Buka Sidebar"
      >
        <Menu size={18} />
      </button>

      {/* Desktop toggle button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className={cn(
          'fixed z-50 p-1.5 rounded-r-md bg-[#2a2b2d] text-[#9aa0a6] hover:text-[#e3e3e3] transition-all duration-300 border border-[#3c3f43]/40 hidden md:block',
          isCollapsed ? 'left-0 top-12' : 'left-72 top-12'
        )}
        title={isCollapsed ? 'Buka Sidebar' : 'Tutup Sidebar'}
      >
        {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
      </button>

      {/* Mobile backdrop */}
      {sidebarOpen && isMobile && (
        <div
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={closeSidebar}
        />
      )}

      <aside className={cn(
        'flex flex-col h-full bg-[#131314] border-r border-[#3c3f43]/40 transition-all duration-300 ease-in-out overflow-hidden',
        isMobile
          ? cn(
              'fixed inset-y-0 left-0 z-40 w-72',
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            )
          : cn(
              'relative',
              isCollapsed ? 'w-0 border-none' : 'w-72'
            )
      )}>
        <div className={cn('flex flex-col h-full w-72', !sidebarOpen && isMobile && 'invisible')}>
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
              onClick={() => { router.push('/chat'); closeSidebar(); }}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#2a2b2d] hover:bg-[#35363a] text-[#e3e3e3] text-sm font-medium transition-colors cursor-pointer"
            >
              <Pencil size={16} className="text-[#9aa0a6]" />
              Chat Baru
            </button>
          </div>

          {/* Conversation list */}
          <div className="flex-1 overflow-y-auto px-2 space-y-4 scrollbar-thin scrollbar-thumb-[#3c3f43] scrollbar-track-transparent">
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
              sortedGroupLabels.map(label => (
                <div key={label} className="space-y-1">
                  <div className="px-5 py-2">
                    <span className="text-xs font-medium text-[#9aa0a6] uppercase tracking-wider">{label}</span>
                  </div>
                  <div className="space-y-0.5">
                    {groupedConversations[label]?.map(conv => {
                      const isActive = pathname === `/chat/${conv._id}`;
                      return (
                        <div
                          key={conv._id}
                          onClick={() => { router.push(`/chat/${conv._id}`); closeSidebar(); }}
                          className={cn(
                            'group flex items-center gap-2 px-3 py-2 rounded-full cursor-pointer transition-colors text-sm',
                            isActive
                              ? 'bg-[#2a2b2d] text-[#e3e3e3]'
                              : 'text-[#9aa0a6] hover:bg-[#1e1f20] hover:text-[#e3e3e3]'
                          )}
                        >
                          <span className={cn('size-2 rounded-full flex-shrink-0', providerColor[conv.model] ?? 'bg-gray-500')} />
                          <span className="flex-1 truncate">{truncate(conv.title, 28)}</span>
                          {processingConversations.has(conv._id) && (
                            <Loader2 size={12} className="text-[#9aa0a6] animate-spin flex-shrink-0" />
                          )}
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              setDeleteModal({ isOpen: true, id: conv._id });
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 rounded-full hover:bg-[#3c3f43] text-[#9aa0a6] hover:text-red-400 transition-all flex-shrink-0"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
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
              onClick={() => setLogoutModal(true)}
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
        </div>
      </aside>

      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null })}
        title="Hapus Percakapan"
        footer={
          <>
            <button
              onClick={() => setDeleteModal({ isOpen: false, id: null })}
              className="px-4 py-2 rounded-full text-sm text-[#9aa0a6] hover:text-[#e3e3e3] transition-colors"
            >
              Batal
            </button>
            <button
              onClick={() => {
                if (deleteModal.id) {
                  deleteConversation(deleteModal.id);
                  if (pathname === `/chat/${deleteModal.id}`) {
                    router.push('/chat');
                  }
                }
                setDeleteModal({ isOpen: false, id: null });
              }}
              className="px-4 py-2 rounded-full text-sm bg-red-500 hover:bg-red-600 text-white font-medium transition-colors"
            >
              Hapus
            </button>
          </>
        }
      >
        Apakah Anda yakin ingin menghapus percakapan ini? Tindakan ini tidak dapat dibatalkan.
      </Modal>

      <Modal
        isOpen={logoutModal}
        onClose={() => setLogoutModal(false)}
        title="Keluar"
        footer={
          <>
            <button
              onClick={() => setLogoutModal(false)}
              className="px-4 py-2 rounded-full text-sm text-[#9aa0a6] hover:text-[#e3e3e3] transition-colors"
            >
              Batal
            </button>
            <button
              onClick={logout}
              className="px-4 py-2 rounded-full text-sm bg-red-500 hover:bg-red-600 text-white font-medium transition-colors"
            >
              Keluar
            </button>
          </>
        }
      >
        Apakah Anda yakin ingin keluar dari akun ini?
      </Modal>
    </>
  );
}

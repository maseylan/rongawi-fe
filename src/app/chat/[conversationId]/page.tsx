import ConversationList from '@/components/chat/ConversationList';
import ChatWindow from '@/components/chat/ChatWindow';

interface Props {
  params: Promise<{ conversationId: string }>;
}

export default async function ConversationPage({ params }: Props) {
  const { conversationId } = await params;

  return (
    <div className="flex h-screen bg-[#131314] text-[#e3e3e3] overflow-hidden">
      <ConversationList />
      <main className="flex-1 flex flex-col min-w-0">
        <ChatWindow conversationId={conversationId} />
      </main>
    </div>
  );
}
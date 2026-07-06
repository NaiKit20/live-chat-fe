'use client';

import { useChat } from '@/hooks/useChat';
import { JoinForm } from '@/components/JoinForm';
import { ChatRoom } from '@/components/ChatRoom';

export default function Home() {
  const {
    connected,
    joined,
    feed,
    users,
    typingUsers,
    username,
    join,
    sendMessage,
    notifyTyping,
  } = useChat();

  // ยังไม่เข้าห้อง -> แสดงฟอร์มกรอกชื่อ
  if (!joined) {
    return <JoinForm onJoin={join} connected={connected} />;
  }

  // เข้าห้องแล้ว -> แสดงหน้าแชท
  return (
    <ChatRoom
      username={username}
      connected={connected}
      feed={feed}
      users={users}
      typingUsers={typingUsers}
      onSend={sendMessage}
      onTyping={notifyTyping}
    />
  );
}

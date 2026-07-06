'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getSocket } from '@/lib/socket';
import type { ChatMessage, FeedItem, SystemMessage } from '@/lib/types';

/**
 * useChat = รวม logic การคุยกับ WebSocket server ไว้ที่เดียว
 *
 * รับผิดชอบ:
 * - connect / join ห้อง
 * - รับ event: history, message, system, users, typing
 * - ส่ง event: message, typing
 * - ดูแล state: รายการข้อความ, รายชื่อ online, สถานะเชื่อมต่อ, คนกำลังพิมพ์
 */
export function useChat() {
  const [connected, setConnected] = useState(false);
  const [joined, setJoined] = useState(false);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [users, setUsers] = useState<string[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);

  const usernameRef = useRef<string>('');
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const socket = getSocket();

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => {
      setConnected(false);
      setJoined(false);
    });

    // ประวัติข้อความ (ส่งมาครั้งเดียวตอน join)
    socket.on('history', (messages: ChatMessage[]) => {
      setFeed(messages.map((m) => ({ kind: 'message', ...m })));
    });

    // ข้อความใหม่แบบ real-time
    socket.on('message', (message: ChatMessage) => {
      setFeed((prev) => [...prev, { kind: 'message', ...message }]);
    });

    // ข้อความระบบ (เข้า/ออกห้อง)
    socket.on('system', (msg: SystemMessage) => {
      setFeed((prev) => [...prev, { kind: 'system', ...msg }]);
    });

    // รายชื่อผู้ใช้ online
    socket.on('users', (list: string[]) => setUsers(list));

    // สถานะกำลังพิมพ์ของคนอื่น
    socket.on(
      'typing',
      ({ username, isTyping }: { username: string; isTyping: boolean }) => {
        setTypingUsers((prev) => {
          if (isTyping) {
            return prev.includes(username) ? prev : [...prev, username];
          }
          return prev.filter((u) => u !== username);
        });
      },
    );

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('history');
      socket.off('message');
      socket.off('system');
      socket.off('users');
      socket.off('typing');
    };
  }, []);

  // เข้าห้องแชทด้วยชื่อผู้ใช้
  const join = useCallback((username: string) => {
    const name = username.trim();
    if (!name) return;

    const socket = getSocket();
    usernameRef.current = name;

    if (!socket.connected) socket.connect();

    // รอ connect เสร็จก่อนค่อยส่ง join
    const doJoin = () => {
      socket.emit('join', { username: name });
      setJoined(true);
    };

    if (socket.connected) doJoin();
    else socket.once('connect', doJoin);
  }, []);

  // ส่งข้อความ
  const sendMessage = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    getSocket().emit('message', { text: trimmed });
  }, []);

  // แจ้งว่ากำลังพิมพ์ (debounce หยุดพิมพ์ 1.5s = ส่ง false)
  const notifyTyping = useCallback(() => {
    const socket = getSocket();
    socket.emit('typing', { isTyping: true });

    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit('typing', { isTyping: false });
    }, 1500);
  }, []);

  return {
    connected,
    joined,
    feed,
    users,
    typingUsers,
    username: usernameRef.current,
    join,
    sendMessage,
    notifyTyping,
  };
}

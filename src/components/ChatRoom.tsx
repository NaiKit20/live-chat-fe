'use client';

import { useEffect, useRef, useState } from 'react';
import type { FeedItem } from '@/lib/types';

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ChatRoom({
  username,
  connected,
  feed,
  users,
  typingUsers,
  onSend,
  onTyping,
}: {
  username: string;
  connected: boolean;
  feed: FeedItem[];
  users: string[];
  typingUsers: string[];
  onSend: (text: string) => void;
  onTyping: () => void;
}) {
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  // เลื่อนลงล่างสุดทุกครั้งที่มีข้อความใหม่
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [feed, typingUsers]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText('');
  };

  // คนที่กำลังพิมพ์ (ไม่รวมตัวเอง)
  const othersTyping = typingUsers.filter((u) => u !== username);

  return (
    <div className="mx-auto flex h-dvh max-w-5xl gap-4 p-4">
      {/* Sidebar รายชื่อ online */}
      <aside className="hidden w-56 shrink-0 flex-col rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:flex">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
          ออนไลน์ ({users.length})
        </h2>
        <ul className="space-y-1 overflow-y-auto text-sm">
          {users.map((u) => (
            <li
              key={u}
              className="flex items-center gap-2 rounded-md px-2 py-1.5 text-zinc-700 dark:text-zinc-300"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-xs font-medium text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
                {u.charAt(0).toUpperCase()}
              </span>
              <span className="truncate">
                {u}
                {u === username && (
                  <span className="text-zinc-400"> (คุณ)</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </aside>

      {/* หน้าต่างแชทหลัก */}
      <main className="flex min-w-0 flex-1 flex-col rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        {/* header */}
        <header className="flex items-center justify-between border-b border-zinc-200 px-5 py-3 dark:border-zinc-800">
          <div>
            <h1 className="font-semibold text-zinc-900 dark:text-zinc-50">
              💬 Live Chat
            </h1>
            <p className="text-xs text-zinc-500">
              เข้าใช้งานในชื่อ <span className="font-medium">{username}</span>
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              connected
                ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
                : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
            }`}
          >
            {connected ? '● เชื่อมต่อแล้ว' : '○ หลุดการเชื่อมต่อ'}
          </span>
        </header>

        {/* รายการข้อความ */}
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {feed.map((item, i) =>
            item.kind === 'system' ? (
              <div key={`s-${i}`} className="text-center">
                <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-500 dark:bg-zinc-800">
                  {item.text}
                </span>
              </div>
            ) : (
              <MessageBubble
                key={item.id}
                mine={item.user === username}
                user={item.user}
                text={item.text}
                time={formatTime(item.createdAt)}
              />
            ),
          )}

          {/* ตัวบ่งชี้กำลังพิมพ์ */}
          {othersTyping.length > 0 && (
            <div className="flex items-center gap-1 text-xs text-zinc-400">
              <TypingDots />
              {othersTyping.join(', ')} กำลังพิมพ์...
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* ช่องพิมพ์ */}
        <form
          onSubmit={submit}
          className="flex gap-2 border-t border-zinc-200 p-3 dark:border-zinc-800"
        >
          <input
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              onTyping();
            }}
            placeholder="พิมพ์ข้อความ..."
            className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            ส่ง
          </button>
        </form>
      </main>
    </div>
  );
}

function MessageBubble({
  mine,
  user,
  text,
  time,
}: {
  mine: boolean;
  user: string;
  text: string;
  time: string;
}) {
  return (
    <div className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
      {!mine && (
        <span className="mb-0.5 px-1 text-xs font-medium text-zinc-500">
          {user}
        </span>
      )}
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2 ${
          mine
            ? 'rounded-br-sm bg-indigo-600 text-white'
            : 'rounded-bl-sm bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
        }`}
      >
        <p className="whitespace-pre-wrap break-words text-sm">{text}</p>
      </div>
      <span className="mt-0.5 px-1 text-[10px] text-zinc-400">{time}</span>
    </div>
  );
}

function TypingDots() {
  return (
    <span className="flex gap-0.5">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}

'use client';

import { useState } from 'react';

// ฟอร์มกรอกชื่อก่อนเข้าห้องแชท
export function JoinForm({
  onJoin,
  connected,
}: {
  onJoin: (username: string) => void;
  connected: boolean;
}) {
  const [name, setName] = useState('');

  return (
    <div className="flex min-h-dvh items-center justify-center bg-zinc-50 p-4 dark:bg-zinc-950">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onJoin(name);
        }}
        className="w-full max-w-sm space-y-4 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            💬 Live Chat
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            ระบบแชทออนไลน์แบบ real-time ด้วย WebSocket
          </p>
        </div>

        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={30}
          placeholder="ตั้งชื่อผู้ใช้ของคุณ..."
          className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
        />

        <button
          type="submit"
          disabled={!name.trim()}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          เข้าห้องแชท
        </button>

        <p className="text-center text-xs text-zinc-400">
          สถานะเซิร์ฟเวอร์:{' '}
          <span className={connected ? 'text-green-500' : 'text-amber-500'}>
            {connected ? 'เชื่อมต่อแล้ว' : 'กำลังเชื่อมต่อ...'}
          </span>
        </p>
      </form>
    </div>
  );
}

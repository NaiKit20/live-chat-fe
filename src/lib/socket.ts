import { io, Socket } from "socket.io-client";

// URL ของ NestJS WebSocket server (ตั้งค่าได้ผ่าน .env.local)
const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL ??
  "https://live-chat-be-et0h.onrender.com";

let socket: Socket | null = null;

/**
 * คืน socket instance เดียว (singleton) ทั้งแอป
 * autoConnect: false -> เราจะสั่ง connect เองตอนผู้ใช้ join
 */
export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      transports: ["websocket"],
    });
  }
  return socket;
}

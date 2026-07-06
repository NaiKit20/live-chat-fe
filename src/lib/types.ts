// ชนิดข้อมูลฝั่ง client ให้ตรงกับ payload ที่ NestJS ส่งมา

export interface ChatMessage {
  id: string;
  user: string;
  text: string;
  createdAt: number;
}

export interface SystemMessage {
  text: string;
  createdAt: number;
}

// ข้อความในหน้าจอ: อาจเป็นข้อความจริงหรือข้อความระบบ (เข้า/ออกห้อง)
export type FeedItem =
  | ({ kind: 'message' } & ChatMessage)
  | ({ kind: 'system' } & SystemMessage);

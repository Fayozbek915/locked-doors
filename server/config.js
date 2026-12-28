import { dataDir } from './paths.js';

/**
 * O'yinning barcha sozlamalari shu yerda. Balansni o'zgartirish uchun
 * boshqa fayllarga tegish shart emas.
 */
export const config = {
  port: Number(process.env.PORT) || 3000,
  dataDir,

  doorsPerStage: 20,
  /** Maxluq personajga yetib kelguncha beriladigan vaqt. */
  answerMs: 25_000,
  /** Qulf sinishi + eshik ochilishi + keyingi eshikkacha yurish. */
  walkMs: 3_200,
  /** O'yin boshidagi birinchi yurish. */
  introMs: 2_600,
  /** Multiplayerda aloqa uzilsa, o'yinchini shuncha vaqt kutamiz. */
  reconnectMs: 10_000,

  /** Bitta to'g'ri javob uchun ball (ustiga qolgan soniyalar qo'shiladi). */
  baseScore: { oson: 10, ortacha: 20, qiyin: 30 },
  /** 20 ta eshikdan ham o'tganlik uchun mukofot. */
  winBonus: { oson: 100, ortacha: 200, qiyin: 300 },

  sessionDays: 30,
  maxChatLength: 200,
};

export const DIFFICULTIES = [
  { id: 'oson', name: 'Oson' },
  { id: 'ortacha', name: "O'rtacha" },
  { id: 'qiyin', name: 'Qiyin' },
];

/** Skafandr ranglari. Mijoz ham shu ro'yxatni /api/meta orqali oladi. */
export const COLORS = [
  { id: 'qizil', name: 'Qizil', hex: '#e5383b' },
  { id: 'kok', name: "Ko'k", hex: '#2f6bff' },
  { id: 'yashil', name: 'Yashil', hex: '#1f9d55' },
  { id: 'sariq', name: 'Sariq', hex: '#ffcb2e' },
  { id: 'pushti', name: 'Pushti', hex: '#ff6fb5' },
  { id: 'toqsariq', name: "To'q sariq", hex: '#ff8a1f' },
  { id: 'binafsha', name: 'Binafsha', hex: '#8447ff' },
  { id: 'havorang', name: 'Havorang', hex: '#33d6e5' },
  { id: 'oq', name: 'Oq', hex: '#e9eef5' },
  { id: 'laym', name: 'Laym', hex: '#9be22d' },
];

export type ZakatType =
  | 'penghasilan'
  | 'fitrah'
  | 'maal_emas'
  | 'maal_tabungan'
  | 'maal_perdagangan';

export interface ZakatBreakdownRow {
  label: string;
  value: string;
  mono?: boolean;
  emphasis?: boolean;
}

export interface ZakatResult {
  type: ZakatType;
  title: string;
  isWajibZakat: boolean;
  statusLabel: string;
  baseAmount: number;
  nisabAmount: number;
  nisabPeriodLabel: string;
  haulRequired: boolean;
  haulMet: boolean;
  haulNote?: string;
  ratePercent: number;
  totalZakat: number;
  goldPricePerGram: number;
  riceInfo?: {
    jumlahJiwa: number;
    kgPerJiwa: number;
    totalKg: number;
    tarifPerJiwa: number;
    kualitas: string;
  };
  breakdown: ZakatBreakdownRow[];
  formulaUsed: string;
  referenceDoc: string;
  disclaimer: string;
  recommendation?: string;
}

export interface Citation {
  docId: string;
  docTitle: string;
  docCode: string;
  category: string;
  section: string;
  page: number;
  excerpt: string;
  score: number;
}

export interface HandoffInfo {
  reason: string;
  category: string;
  whatsappLabel: string;
  whatsappUrl: string;
  email: string;
  officeAddress: string;
  officeHours: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: Citation[];
  zakatResult?: ZakatResult;
  handoff?: HandoffInfo;
  outOfScope?: boolean;
  topic?: string;
  isError?: boolean;
}

export interface ChatThread {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}


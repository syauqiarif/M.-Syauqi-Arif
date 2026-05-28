/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Role = 'admin' | 'ketua' | 'bendahara' | 'distribusi' | 'dokumentasi';

export type AnimalType = 'sapi' | 'kambing';

export type AnimalStatus = 'menunggu' | 'disembelih' | 'dikuliti' | 'dipotong' | 'selesai_distribusi';

export type PaymentStatus = 'unpaid' | 'pending' | 'verified';

export type KuponStatus = 'belum_diambil' | 'sudah_diambil';

export interface Mudhohi {
  id: string;
  name: string;
  phone: string;
  animalType: AnimalType;
  animalGroupId: string | null; // e.g., "SAPI-A", "SAPI-B"
  weightEstimated?: number;
  amountPaid: number;
  paymentStatus: PaymentStatus;
  paymentProofUrl: string | null;
  registrationDate: string;
  kuponCode: string;
  notes?: string;
}

export interface AnimalQurban {
  id: string;
  code: string; // e.g., "SP-01", "KB-01"
  type: AnimalType;
  weight: number;
  price: number;
  mudhohiIds: string[]; // Up to 7 people for sapi, 1 for kambing
  status: AnimalStatus;
  imageUrl: string | null;
  notes?: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface Mustahiq {
  id: string;
  name: string;
  phone: string;
  address: string;
  rt: string;
  rw: string;
  sessionSlot: string; // e.g., "Sesi 1 (08:00 - 09:00)"
  kuponCode: string;
  status: KuponStatus;
  takenAt: string | null;
  verificationStaff?: string;
}

export interface FinanceTransaction {
  id: string;
  type: 'pemasukan' | 'pengeluaran';
  category: string; // e.g., "Pembelian Hewan", "Operasional Tenda", "Pendaftaran Mudhohi"
  amount: number;
  date: string;
  description: string;
  operator: string;
}

export interface RABItem {
  id: string;
  item: string;
  category: 'hewan' | 'operasional' | 'konsumsi' | 'peralatan' | 'lainnya';
  estimatedCost: number;
  actualCost: number;
  quantity: number;
  notes?: string;
}

export interface Staff {
  id: string;
  name: string;
  role: Role;
  phone: string;
  idCardNumber: string;
  email?: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  operatorName: string;
  role: string;
  timestamp: string;
  details: string;
}

export interface QurbanStats {
  totalSapi: number;
  totalKambing: number;
  totalMudhohi: number;
  totalMustahiq: number;
  kuponTakenCount: number;
  kuponPendingCount: number;
  statusDistribution: {
    menunggu: number;
    disembelih: number;
    dikuliti: number;
    dipotong: number;
    selesai_distribusi: number;
  };
  meatStockKg: number; // in Kilograms
}

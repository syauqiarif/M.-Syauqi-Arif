/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Mudhohi,
  AnimalQurban,
  Mustahiq,
  FinanceTransaction,
  RABItem,
  Staff,
  ActivityLog,
  QurbanStats,
} from '../types/qurban';

import { db, handleFirestoreError, OperationType } from './firebase';
import { doc, setDoc, deleteDoc, getDocs, collection, writeBatch } from 'firebase/firestore';

// Key names for local storage persistence
const STORAGE_PREFIX = 'qurban_digital_';
const KEYS = {
  MUDHOHI: STORAGE_PREFIX + 'mudhohi',
  ANIMALS: STORAGE_PREFIX + 'animals',
  MUSTAHIQ: STORAGE_PREFIX + 'mustahiq',
  FINANCE: STORAGE_PREFIX + 'finance',
  RAB: STORAGE_PREFIX + 'rab',
  STAFF: STORAGE_PREFIX + 'staff',
  LOGS: STORAGE_PREFIX + 'logs',
  WA_LOGS: STORAGE_PREFIX + 'wa_logs',
};

// Initial datasets representing beautiful, production-ready seed records
const INITIAL_STAFF: Staff[] = [
  { id: 'STF-1', name: 'Syauqi', role: 'admin', phone: '081234567890', idCardNumber: 'PAN-2026-001' },
  { id: 'STF-2', name: 'H. Syukron', role: 'ketua', phone: '081234567891', idCardNumber: 'PAN-2026-002' },
  { id: 'STF-3', name: 'Siti Aisyah', role: 'bendahara', phone: '081234567892', idCardNumber: 'PAN-2026-003' },
  { id: 'STF-4', name: 'M. Rizky', role: 'distribusi', phone: '081234567893', idCardNumber: 'PAN-2026-004' },
  { id: 'STF-5', name: 'Budi Setiawan', role: 'dokumentasi', phone: '081234567894', idCardNumber: 'PAN-2026-005' },
];

const INITIAL_MUDHOHI: Mudhohi[] = [
  { id: 'MDH-1', name: 'Pak H. Bambang', phone: '081928374650', animalType: 'sapi', animalGroupId: 'SP-01', weightEstimated: 350, amountPaid: 3500000, paymentStatus: 'verified', paymentProofUrl: 'verified_auto', registrationDate: '2026-05-20', kuponCode: 'KUP-M-001', notes: 'Sapi Kelompok A' },
  { id: 'MDH-2', name: 'Ibu Hj. Aminah', phone: '081928374651', animalType: 'sapi', animalGroupId: 'SP-01', weightEstimated: 350, amountPaid: 3500000, paymentStatus: 'verified', paymentProofUrl: 'verified_auto', registrationDate: '2026-05-20', kuponCode: 'KUP-M-002', notes: 'Sapi Kelompok A' },
  { id: 'MDH-3', name: 'Bpk. Dani', phone: '081928374652', animalType: 'sapi', animalGroupId: 'SP-01', weightEstimated: 350, amountPaid: 3500000, paymentStatus: 'verified', paymentProofUrl: 'verified_auto', registrationDate: '2026-05-21', kuponCode: 'KUP-M-003' },
  { id: 'MDH-4', name: 'Bpk. Eko', phone: '081928374653', animalType: 'sapi', animalGroupId: 'SP-01', weightEstimated: 350, amountPaid: 3500000, paymentStatus: 'verified', paymentProofUrl: 'verified_auto', registrationDate: '2026-05-21', kuponCode: 'KUP-M-004' },
  { id: 'MDH-5', name: 'Ibu Rahma', phone: '081928374654', animalType: 'sapi', animalGroupId: 'SP-01', weightEstimated: 350, amountPaid: 3500000, paymentStatus: 'verified', paymentProofUrl: 'verified_auto', registrationDate: '2026-05-22', kuponCode: 'KUP-M-005' },
  { id: 'MDH-6', name: 'Bpk. Fajar', phone: '081928374655', animalType: 'sapi', animalGroupId: 'SP-01', weightEstimated: 350, amountPaid: 3500000, paymentStatus: 'verified', paymentProofUrl: 'verified_auto', registrationDate: '2026-05-22', kuponCode: 'KUP-M-006' },
  { id: 'MDH-7', name: 'Ibu Lilis', phone: '081928374656', animalType: 'sapi', animalGroupId: 'SP-01', weightEstimated: 350, amountPaid: 3500000, paymentStatus: 'verified', paymentProofUrl: 'verified_auto', registrationDate: '2026-05-23', kuponCode: 'KUP-M-007', notes: 'Kelompok A Lengkap' },
  { id: 'MDH-8', name: 'Bpk. Hendra', phone: '081298453412', animalType: 'kambing', animalGroupId: 'KB-01', weightEstimated: 45, amountPaid: 3000000, paymentStatus: 'verified', paymentProofUrl: 'verified_auto', registrationDate: '2026-05-24', kuponCode: 'KUP-M-008', notes: 'Kambing Premium' },
  { id: 'MDH-9', name: 'Ibu Ratih', phone: '081543123490', animalType: 'kambing', animalGroupId: 'KB-02', weightEstimated: 38, amountPaid: 2600000, paymentStatus: 'pending', paymentProofUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?q=80', registrationDate: '2026-05-25', kuponCode: 'KUP-M-009', notes: 'Menunggu verifikasi bendahara' },
];

const INITIAL_ANIMALS: AnimalQurban[] = [
  { id: 'ANM-1', code: 'SP-01', type: 'sapi', weight: 450, price: 24500000, mudhohiIds: ['MDH-1', 'MDH-2', 'MDH-3', 'MDH-4', 'MDH-5', 'MDH-6', 'MDH-7'], status: 'disembelih', imageUrl: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&q=80&w=400', updatedAt: '2026-05-28T09:00:00Z', notes: 'Sapi Kelompok 1, disembelih jam 08:00' },
  { id: 'ANM-2', code: 'SP-02', type: 'sapi', weight: 420, price: 23000000, mudhohiIds: [], status: 'menunggu', imageUrl: null, updatedAt: '2026-05-28T07:15:00Z', notes: 'Kelompok 2 belum terisi penuh' },
  { id: 'ANM-3', code: 'KB-01', type: 'kambing', weight: 45, price: 3000000, mudhohiIds: ['MDH-8'], status: 'selesai_distribusi', imageUrl: 'https://images.unsplash.com/photo-1524024414300-1faab3658dc7?auto=format&fit=crop&q=80&w=400', updatedAt: '2026-05-28T10:45:00Z', notes: 'Kambing Bpk. Hendra, tuntas didistribusikan' },
  { id: 'ANM-4', code: 'KB-02', type: 'kambing', weight: 38, price: 2600000, mudhohiIds: ['MDH-9'], status: 'dikuliti', imageUrl: null, updatedAt: '2026-05-28T10:15:00Z', notes: 'Kambing Ibu Ratih, sedang dikuliti' },
];

const INITIAL_MUSTAHIQ: Mustahiq[] = [
  { id: 'MST-1', name: 'Pak Salim', phone: '08129990001', address: 'Baleendah RT 01 / RW 03', rt: '01', rw: '03', sessionSlot: 'Sesi A (08:00 - 09:30)', kuponCode: 'KUP-W-101', status: 'sudah_diambil', takenAt: '2026-05-28T08:45:00Z', verificationStaff: 'M. Rizky' },
  { id: 'MST-2', name: 'Ibu Saodah', phone: '08129990002', address: 'Baleendah RT 01 / RW 03', rt: '01', rw: '03', sessionSlot: 'Sesi A (08:00 - 09:30)', kuponCode: 'KUP-W-102', status: 'sudah_diambil', takenAt: '2026-05-28T09:12:00Z', verificationStaff: 'M. Rizky' },
  { id: 'MST-3', name: 'Pak Joko Sukitno', phone: '08129990003', address: 'Baleendah RT 02 / RW 03', rt: '02', rw: '03', sessionSlot: 'Sesi B (09:30 - 11:00)', kuponCode: 'KUP-W-103', status: 'belum_diambil', takenAt: null },
  { id: 'MST-4', name: 'Ibu Sumiati', phone: '08129990004', address: 'Baleendah RT 02 / RW 03', rt: '02', rw: '03', sessionSlot: 'Sesi B (09:30 - 11:00)', kuponCode: 'KUP-W-104', status: 'belum_diambil', takenAt: null },
  { id: 'MST-5', name: 'Pak Dadang', phone: '08129990005', address: 'Baleendah RT 03 / RW 03', rt: '03', rw: '03', sessionSlot: 'Sesi C (01:00 - 14:30)', kuponCode: 'KUP-W-105', status: 'belum_diambil', takenAt: null },
  { id: 'MST-6', name: 'Mbah Kromo', phone: '08129990006', address: 'Baleendah RT 03 / RW 03', rt: '03', rw: '03', sessionSlot: 'Sesi C (01:00 - 14:30)', kuponCode: 'KUP-W-106', status: 'belum_diambil', takenAt: null },
];

const INITIAL_FINANCE: FinanceTransaction[] = [
  { id: 'TX-1', type: 'pemasukan', category: 'Pendaftaran Mudhohi', amount: 24500000, date: '2026-05-23', description: 'Pembayaran iuran sapi mudhohi kelompok A lengkap', operator: 'Siti Aisyah' },
  { id: 'TX-2', type: 'pemasukan', category: 'Pendaftaran Mudhohi', amount: 3000000, date: '2026-05-24', description: 'Pembayaran kambing kambing Bpk Hendra tuntas', operator: 'Siti Aisyah' },
  { id: 'TX-3', type: 'pengeluaran', category: 'Pembelian Hewan', amount: 20000000, date: '2026-05-25', description: 'Pembelian 1 Ekor Sapi Limosin 450 Kg (SP-01) di ternak amanah', operator: 'H. Syukron' },
  { id: 'TX-4', type: 'pengeluaran', category: 'Peralatan & Logistik', amount: 450000, date: '2026-05-26', description: 'Pembelian tali tambang, terpal beralas, gantungan daging, pisau potong, dan kantong kresek ramah lingkungan', operator: 'M. Rizky' },
  { id: 'TX-5', type: 'pengeluaran', category: 'Konsumsi Panitia', amount: 300000, date: '2026-05-27', description: 'Makan siang rapat pemantapan panitia qurban', operator: 'Siti Aisyah' },
];

const INITIAL_RAB: RABItem[] = [
  { id: 'RAB-1', item: 'Pembelian Hewan Sapi', category: 'hewan', estimatedCost: 25000000, actualCost: 20000000, quantity: 1, notes: 'Target sapi 450-500kg' },
  { id: 'RAB-2', item: 'Pembelian Hewan Kambing', category: 'hewan', estimatedCost: 3500000, actualCost: 3000000, quantity: 1 },
  { id: 'RAB-3', item: 'Tali Tambang & Terpal alas', category: 'operasional', estimatedCost: 300000, actualCost: 250000, quantity: 1 },
  { id: 'RAB-4', item: 'Kresek Bio-degradable 1500 pcs', category: 'operasional', estimatedCost: 250000, actualCost: 200000, quantity: 1 },
  { id: 'RAB-5', item: 'Konsumsi Penyembelihan & Cacah', category: 'konsumsi', estimatedCost: 1000000, actualCost: 0, quantity: 1, notes: 'Disediakan saat hari H kejadian' },
  { id: 'RAB-6', item: 'Insentif Jagal Profesional', category: 'operasional', estimatedCost: 1500000, actualCost: 0, quantity: 1, notes: 'Jagalan 1 Sapi, 2 Kambing' },
];

const INITIAL_LOGS: ActivityLog[] = [
  { id: 'LOG-1', action: 'Inisialisasi', operatorName: 'Syauqi', role: 'admin', timestamp: '2026-05-28T07:00:00Z', details: 'Sistem qurban diaktifkan dengan 5 personel pendukung.' },
  { id: 'LOG-2', action: 'Pembayaran Terverifikasi', operatorName: 'Siti Aisyah', role: 'bendahara', timestamp: '2026-05-28T07:30:00Z', details: 'Pembayaran Sapi Mudhohi Kelompok A berhasil diverifikasi.' },
  { id: 'LOG-3', action: 'Update Status Hewan', operatorName: 'Budi Setiawan', role: 'dokumentasi', timestamp: '2026-05-28T08:05:00Z', details: 'Status SP-01 diubah dari tunggu menjadi DISMEBELIH.' },
];

export interface WhatsAppLog {
  id: string;
  phone: string;
  message: string;
  timestamp: string;
  recipientName: string;
  status: 'sent' | 'failed';
}

class QurbanDatabase {
  private get<T>(key: string, defaultValue: T): T {
    try {
      const val = localStorage.getItem(key);
      if (!val) return defaultValue;
      return JSON.parse(val) as T;
    } catch {
      return defaultValue;
    }
  }

  private set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn("Storage write failed: Local storage full or unavailable in sandboxed iframe.", e);
    }
  }

  // --- Seed Data Initializer for Firestore and Local Fallback ---
  public async bootstrapIfEmpty(): Promise<void> {
    // Populate local storage if blank
    if (!localStorage.getItem(KEYS.MUDHOHI)) {
      this.set(KEYS.MUDHOHI, INITIAL_MUDHOHI);
    }
    if (!localStorage.getItem(KEYS.ANIMALS)) {
      this.set(KEYS.ANIMALS, INITIAL_ANIMALS);
    }
    if (!localStorage.getItem(KEYS.MUSTAHIQ)) {
      this.set(KEYS.MUSTAHIQ, INITIAL_MUSTAHIQ);
    }
    if (!localStorage.getItem(KEYS.FINANCE)) {
      this.set(KEYS.FINANCE, INITIAL_FINANCE);
    }
    if (!localStorage.getItem(KEYS.RAB)) {
      this.set(KEYS.RAB, INITIAL_RAB);
    }
    if (!localStorage.getItem(KEYS.STAFF)) {
      this.set(KEYS.STAFF, INITIAL_STAFF);
    }
    if (!localStorage.getItem(KEYS.LOGS)) {
      this.set(KEYS.LOGS, INITIAL_LOGS);
    }

    try {
      const staffSnap = await getDocs(collection(db, 'staff'));
      if (staffSnap.empty) {
        console.log("Firestore collections are empty. Seeding gorgeous records package...");
        const batch = writeBatch(db);

        INITIAL_STAFF.forEach(item => {
          batch.set(doc(db, 'staff', item.id), item);
        });
        INITIAL_MUDHOHI.forEach(item => {
          batch.set(doc(db, 'mudhohi', item.id), item);
        });
        INITIAL_ANIMALS.forEach(item => {
          batch.set(doc(db, 'animals', item.id), item);
        });
        INITIAL_MUSTAHIQ.forEach(item => {
          batch.set(doc(db, 'mustahiq', item.id), item);
        });
        INITIAL_FINANCE.forEach(item => {
          batch.set(doc(db, 'finance', item.id), item);
        });
        INITIAL_RAB.forEach(item => {
          batch.set(doc(db, 'rab', item.id), item);
        });
        INITIAL_LOGS.forEach(item => {
          batch.set(doc(db, 'logs', item.id), item);
        });

        await batch.commit();
        console.log("Firestore successfully populated with seed data!");
      }
    } catch (err) {
      console.warn("Firestore seeding bypassed or failed (relying on local storage fallback). This is expected if secure read/write rules are processing auth initialization. Details:", err);
    }
  }

  public async resetAllData(): Promise<void> {
    this.set(KEYS.MUDHOHI, INITIAL_MUDHOHI);
    this.set(KEYS.ANIMALS, INITIAL_ANIMALS);
    this.set(KEYS.MUSTAHIQ, INITIAL_MUSTAHIQ);
    this.set(KEYS.FINANCE, INITIAL_FINANCE);
    this.set(KEYS.RAB, INITIAL_RAB);
    this.set(KEYS.STAFF, INITIAL_STAFF);
    const resetLog: ActivityLog = {
      id: 'LOG-RESET-' + Date.now(),
      action: 'Database Reset',
      operatorName: 'System',
      role: 'admin',
      timestamp: new Date().toISOString(),
      details: 'Seluruh records database telah distel ulang ke data contoh awal.'
    };
    this.set(KEYS.LOGS, [resetLog]);
    this.set(KEYS.WA_LOGS, []);

    // Also push resets to Firestore
    try {
      const batch = writeBatch(db);

      // Clean/reset entities to initial state
      INITIAL_STAFF.forEach(item => batch.set(doc(db, 'staff', item.id), item));
      INITIAL_MUDHOHI.forEach(item => batch.set(doc(db, 'mudhohi', item.id), item));
      INITIAL_ANIMALS.forEach(item => batch.set(doc(db, 'animals', item.id), item));
      INITIAL_MUSTAHIQ.forEach(item => batch.set(doc(db, 'mustahiq', item.id), item));
      INITIAL_FINANCE.forEach(item => batch.set(doc(db, 'finance', item.id), item));
      INITIAL_RAB.forEach(item => batch.set(doc(db, 'rab', item.id), item));
      batch.set(doc(db, 'logs', resetLog.id), resetLog);

      await batch.commit();
      console.log("Firestore collections successfully reset to initial states.");
    } catch (err) {
      console.warn("Firestore resetAllData sync bypassed/failed:", err);
    }
  }

  // ==== MUDHOHI ENTITY ====
  public getMudhohi(): Mudhohi[] {
    return this.get<Mudhohi[]>(KEYS.MUDHOHI, INITIAL_MUDHOHI);
  }

  public async saveMudhohi(data: Mudhohi, operator: Staff): Promise<void> {
    const list = this.getMudhohi();
    const index = list.findIndex(item => item.id === data.id);
    const isNew = index === -1;

    if (isNew) {
      list.push(data);
    } else {
      list[index] = data;
    }
    this.set(KEYS.MUDHOHI, list);

    try {
      await setDoc(doc(db, 'mudhohi', data.id), data);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `mudhohi/${data.id}`);
    }

    // Auto update related animal if dynamic grouping
    if (data.animalGroupId) {
      this.addMudhohiToAnimal(data.animalGroupId, data.id);
    }

    // Add financial entry if verified and paid
    if (data.paymentStatus === 'verified') {
      const financeList = this.getFinanceTransactions();
      const exist = financeList.find(x => x.description.includes(data.name));
      if (!exist) {
        this.saveFinanceTransaction({
          id: 'TX-AUTO-' + Date.now(),
          type: 'pemasukan',
          category: 'Pendaftaran Mudhohi',
          amount: data.amountPaid,
          date: new Date().toISOString().split('T')[0],
          description: `Pembayaran Registrasi Mudhohi Qurban: ${data.name} (${data.animalType.toUpperCase()})`,
          operator: operator.name
        }, operator);
      }
    }

    this.writeLog(
      isNew ? 'Registrasi Mudhohi' : 'Update Mudhohi',
      operator,
      `Pendaftaran mudhohi ${data.name} senilai Rp ${data.amountPaid.toLocaleString()} (${data.animalType.toUpperCase()}).`
    );

    // Trigger WA simulation
    this.simulateWhatsApp(
      data.phone,
      data.name,
      `Yth Bapak/Ibu *${data.name}*. Terimakasih telah mendaftarkan diri dalam Program Qurban Digital 2026. Kupon Digital Anda: *${data.kuponCode}*. Status Pembayaran: *${data.paymentStatus === 'verified' ? 'TERVERIFIKASI' : 'PENDING'}*. Semoga amal ibadah qurban bapak/ibu berkah & diterima Allah SWT.`
    );
  }

  public async deleteMudhohi(id: string, operator: Staff): Promise<void> {
    const list = this.getMudhohi();
    const found = list.find(x => x.id === id);
    if (!found) return;

    const newList = list.filter(item => item.id !== id);
    this.set(KEYS.MUDHOHI, newList);

    try {
      await deleteDoc(doc(db, 'mudhohi', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `mudhohi/${id}`);
    }

    // Remove from animal mudhohis
    const animals = this.getAnimals();
    animals.forEach(anm => {
      if (anm.mudhohiIds.includes(id)) {
        anm.mudhohiIds = anm.mudhohiIds.filter(x => x !== id);
        this.saveAnimal(anm, operator);
      }
    });

    this.writeLog('Hapus Mudhohi', operator, `Data mudhohi bernama ${found.name} telah dihapus.`);
  }

  // ==== ANIMAL ENTITY ====
  public getAnimals(): AnimalQurban[] {
    return this.get<AnimalQurban[]>(KEYS.ANIMALS, INITIAL_ANIMALS);
  }

  public async saveAnimal(data: AnimalQurban, operator: Staff): Promise<void> {
    const list = this.getAnimals();
    const index = list.findIndex(item => item.id === data.id);
    const isNew = index === -1;

    if (isNew) {
      list.push(data);
    } else {
      const oldStatus = list[index]?.status;
      list[index] = data;

      // Status change event notification blast!
      if (oldStatus && oldStatus !== data.status) {
        // Find mudhohis linked
        const mudhohiList = this.getMudhohi();
        const linkedMudhohis = mudhohiList.filter(m => data.mudhohiIds.includes(m.id));
        linkedMudhohis.forEach(m => {
          this.simulateWhatsApp(
            m.phone,
            m.name,
            `Assalamu'alaikum wr. wb. Info Qurban Digital untuk bapak/ibu *${m.name}*. Hewan qurban Anda dengan ID *${data.code}* (${data.type.toUpperCase()}) saat ini berstatus: *${data.status.toUpperCase()}*. Dokumentasi & kabar terupdate realtime di portal qurban digital kami. Jazakumullah Khairan!`
          );
        });
      }
    }
    this.set(KEYS.ANIMALS, list);

    try {
      await setDoc(doc(db, 'animals', data.id), data);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `animals/${data.id}`);
    }

    this.writeLog(
      isNew ? 'Tambah Hewan Qurban' : 'Update Status Hewan',
      operator,
      `Hewan ${data.code} (${data.type.toUpperCase()}) status: ${data.status.toUpperCase()}.`
    );
  }

  private addMudhohiToAnimal(animalIdOrCode: string, mudhohiId: string): void {
    const list = this.getAnimals();
    const anim = list.find(x => x.id === animalIdOrCode || x.code === animalIdOrCode);
    if (!anim) return;

    if (!anim.mudhohiIds.includes(mudhohiId)) {
      anim.mudhohiIds.push(mudhohiId);
      this.set(KEYS.ANIMALS, list);
      try {
        setDoc(doc(db, 'animals', anim.id), anim).catch(err => {
          console.warn("Asynchronous Firestore sync of linked animal failed:", err);
        });
      } catch (err) {
        console.error(err);
      }
    }
  }

  // ==== MUSTAHIQ ENTITY ====
  public getMustahiq(): Mustahiq[] {
    return this.get<Mustahiq[]>(KEYS.MUSTAHIQ, INITIAL_MUSTAHIQ);
  }

  public async saveMustahiq(data: Mustahiq, operator: Staff): Promise<void> {
    const list = this.getMustahiq();
    const index = list.findIndex(item => item.id === data.id);
    const isNew = index === -1;

    if (isNew) {
      list.push(data);
    } else {
      list[index] = data;
    }
    this.set(KEYS.MUSTAHIQ, list);

    try {
      await setDoc(doc(db, 'mustahiq', data.id), data);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `mustahiq/${data.id}`);
    }

    this.writeLog(
      isNew ? 'Registrasi Warga Mustahiq' : 'Update Warga Mustahiq',
      operator,
      `Warga ${data.name} RT ${data.rt}/RW ${data.rw} terdata di ${data.sessionSlot}.`
    );
  }

  public async deleteMustahiq(id: string, operator: Staff): Promise<void> {
    const list = this.getMustahiq();
    const found = list.find(x => x.id === id);
    if (!found) return;

    this.set(KEYS.MUSTAHIQ, list.filter(x => x.id !== id));

    try {
      await deleteDoc(doc(db, 'mustahiq', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `mustahiq/${id}`);
    }

    this.writeLog('Hapus Mustahiq', operator, `Data mustahiq bernama ${found.name} RT ${found.rt} dihapus.`);
  }

  /**
   * Safe check in scan-out coupon meat voucher distribution to prevent double claims
   */
  public claimMeatVoucher(kuponCode: string, operator: Staff): { success: boolean; message: string; data?: Mustahiq } {
    const list = this.getMustahiq();
    const mustahiq = list.find(m => m.kuponCode.trim().toLowerCase() === kuponCode.trim().toLowerCase());

    if (!mustahiq) {
      return { success: false, message: 'Kupon tidak terdaftar di database!' };
    }

    if (mustahiq.status === 'sudah_diambil') {
      return {
        success: false,
        message: `Kupon SUDAH DIKLAIM oleh ${mustahiq.name} pada ${new Date(mustahiq.takenAt || '').toLocaleTimeString('id-ID')} WIB! Proteksi anti-double claim aktif.`,
        data: mustahiq
      };
    }

    // Process voucher taking
    mustahiq.status = 'sudah_diambil';
    mustahiq.takenAt = new Date().toISOString();
    mustahiq.verificationStaff = operator.name;

    this.set(KEYS.MUSTAHIQ, list);

    try {
      setDoc(doc(db, 'mustahiq', mustahiq.id), mustahiq).catch(err => {
        console.warn("Firestore claim status updates failed async:", err);
      });
    } catch (err) {
      console.error(err);
    }

    this.writeLog(
      'Klaim Kupon Daging',
      operator,
      `Mustahiq ${mustahiq.name} (Kupon: ${kuponCode}) berhasil divalidasi dan menerima paket daging.`
    );

    // Send mock notification to Mustahiq
    this.simulateWhatsApp(
      mustahiq.phone || '08122334455',
      mustahiq.name,
      `Yth *${mustahiq.name}*. Kupon daging *${mustahiq.kuponCode}* telah sukses divalidasi di meja distribusi panitia pada pukul *${new Date().toLocaleTimeString('id-ID')}* WIB. Terimakasih telah tertib mengantri sesuai sesi!`
    );

    return { success: true, message: `Sukses verifikasi! Berikan paket daging kepada *${mustahiq.name}*`, data: mustahiq };
  }

  // ==== FINANCE TRANSACTIONS ====
  public getFinanceTransactions(): FinanceTransaction[] {
    return this.get<FinanceTransaction[]>(KEYS.FINANCE, INITIAL_FINANCE);
  }

  public async saveFinanceTransaction(data: FinanceTransaction, operator: Staff): Promise<void> {
    const list = this.getFinanceTransactions();
    list.push(data);
    this.set(KEYS.FINANCE, list);

    try {
      await setDoc(doc(db, 'finance', data.id), data);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `finance/${data.id}`);
    }

    // If it's actual expenditure, let's sync up as actualCost in matching RAB item
    if (data.type === 'pengeluaran') {
      const rabs = this.getRAB();
      const match = rabs.find(r => data.description.toLowerCase().includes(r.item.toLowerCase()) || data.category.toLowerCase().includes(r.category.toLowerCase()));
      if (match) {
        match.actualCost += data.amount;
        this.set(KEYS.RAB, rabs);
        try {
          setDoc(doc(db, 'rab', match.id), match).catch(err => {
            console.warn("Async RAB sync failed:", err);
          });
        } catch (err) {
          console.error(err);
        }
      }
    }

    this.writeLog(
      data.type === 'pemasukan' ? 'Kas Masuk' : 'Kas Keluar',
      operator,
      `Pencatatan keuangan kategori ${data.category} senilai Rp ${data.amount.toLocaleString()}.`
    );
  }

  // ==== PLAN ANGGARAN BIAYA (RAB) ====
  public getRAB(): RABItem[] {
    return this.get<RABItem[]>(KEYS.RAB, INITIAL_RAB);
  }

  public async saveRAB(data: RABItem, operator: Staff): Promise<void> {
    const list = this.getRAB();
    const index = list.findIndex(item => item.id === data.id);
    if (index === -1) {
      list.push(data);
    } else {
      list[index] = data;
    }
    this.set(KEYS.RAB, list);

    try {
      await setDoc(doc(db, 'rab', data.id), data);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `rab/${data.id}`);
    }

    this.writeLog('Update RAB', operator, `Rencana anggaran item '${data.item}' diperbarui/ditambahkan.`);
  }

  public async deleteRAB(id: string, operator: Staff): Promise<void> {
    const list = this.getRAB();
    const found = list.find(x => x.id === id);
    if (!found) return;

    this.set(KEYS.RAB, list.filter(item => item.id !== id));

    try {
      await deleteDoc(doc(db, 'rab', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `rab/${id}`);
    }

    this.writeLog('Hapus RAB', operator, `Item rencana anggaran '${found.item}' ditiadakan.`);
  }

  // ==== PANITIA STAFF ENTITY ====
  public getStaff(): Staff[] {
    const list = this.get<Staff[]>(KEYS.STAFF, INITIAL_STAFF);
    let updated = false;
    const migrated = list.map(item => {
      if (item.id === 'STF-1' && item.name === 'Ahmad Fauzi') {
        updated = true;
        return { ...item, name: 'Syauqi' };
      }
      return item;
    });
    if (updated) {
      this.set(KEYS.STAFF, migrated);
      return migrated;
    }
    return list;
  }

  public async saveStaff(data: Staff, operator: Staff): Promise<void> {
    const list = this.getStaff();
    const index = list.findIndex(item => item.id === data.id);
    const isNew = index === -1;
    if (isNew) {
      list.push(data);
    } else {
      list[index] = data;
    }
    this.set(KEYS.STAFF, list);

    try {
      await setDoc(doc(db, 'staff', data.id), data);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `staff/${data.id}`);
    }

    this.writeLog(
      isNew ? 'Tambah Panitia' : 'Update Panitia',
      operator,
      `Data panitia ${data.name} (Role: ${data.role.toUpperCase()}) diperbarui.`
    );
  }

  // ==== SYSTEM UTILITIES ====
  public getLogs(): ActivityLog[] {
    return this.get<ActivityLog[]>(KEYS.LOGS, INITIAL_LOGS);
  }

  public writeLog(action: string, operator: Staff, details: string): void {
    const list = this.getLogs();
    const newLog: ActivityLog = {
      id: 'LOG-' + Date.now(),
      action,
      operatorName: operator.name,
      role: operator.role,
      timestamp: new Date().toISOString(),
      details,
    };
    list.unshift(newLog); // Newest first
    const capped = list.slice(0, 150);
    this.set(KEYS.LOGS, capped);

    try {
      setDoc(doc(db, 'logs', newLog.id), newLog).catch(err => {
        console.warn("Async activity log Firestore entry failed:", err);
      });
    } catch (err) {
      console.error(err);
    }
  }

  // WhatsApp Simulation Logging (Fonnte Simulation)
  public getWhatsAppLogs(): WhatsAppLog[] {
    return this.get<WhatsAppLog[]>(KEYS.WA_LOGS, []);
  }

  public simulateWhatsApp(phone: string, recipientName: string, message: string): void {
    const logs = this.getWhatsAppLogs();
    const newLog: WhatsAppLog = {
      id: 'WA-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      phone,
      recipientName,
      message,
      timestamp: new Date().toISOString(),
      status: 'sent'
    };
    logs.unshift(newLog);
    this.set(KEYS.WA_LOGS, logs.slice(0, 100));
  }

  // Calculate Realtime Stats based on standard parameters
  public getStats(): QurbanStats {
    const mudhohi = this.getMudhohi();
    const animals = this.getAnimals();
    const mustahiq = this.getMustahiq();

    const sumSapi = animals.filter(a => a.type === 'sapi').length;
    const sumKambing = animals.filter(a => a.type === 'kambing').length;

    const kuponTaken = mustahiq.filter(m => m.status === 'sudah_diambil').length;
    const kuponPending = mustahiq.filter(m => m.status === 'belum_diambil').length;

    const dist: QurbanStats['statusDistribution'] = {
      menunggu: 0,
      disembelih: 0,
      dikuliti: 0,
      dipotong: 0,
      selesai_distribusi: 0
    };

    animals.forEach(anim => {
      if (dist[anim.status] !== undefined) {
        dist[anim.status] += 1;
      }
    });

    // Compute meat weight estimate. Sapi yields about ~50% weight in carcass. Double that in portion packs.
    // Let's assume each verified animal produces customized kilograms. Sapi ~150kg clean meat, Kambing ~15kg clean meat
    const processedAnimals = animals.filter(a => a.status !== 'menunggu');
    let meatStockKg = 0;
    processedAnimals.forEach(a => {
      if (a.type === 'sapi') {
        meatStockKg += (a.weight * 0.35); // Estimated clean distribution meat (35% of total weight)
      } else {
        meatStockKg += (a.weight * 0.4);  // 40% of total weight for kambing
      }
    });

    // Portion packs deduction (assume each coupon gives 1.5 kg of meat)
    meatStockKg = Math.max(0, parseFloat((meatStockKg - kuponTaken * 1.5).toFixed(1)));

    return {
      totalSapi: sumSapi,
      totalKambing: sumKambing,
      totalMudhohi: mudhohi.length,
      totalMustahiq: mustahiq.length,
      kuponTakenCount: kuponTaken,
      kuponPendingCount: kuponPending,
      statusDistribution: dist,
      meatStockKg: parseFloat(meatStockKg.toFixed(1))
    };
  }
}

export const qurbanDb = new QurbanDatabase();
// Prime storage on module load
qurbanDb.bootstrapIfEmpty();

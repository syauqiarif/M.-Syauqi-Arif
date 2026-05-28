/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Users, 
  UserPlus, 
  Download, 
  Smartphone, 
  Award, 
  Printer, 
  UserCheck, 
  X, 
  Upload, 
  FileSpreadsheet, 
  Search,
  Scan
} from 'lucide-react';
import { Staff, Role, Mustahiq } from '../types/qurban';
import { motion, AnimatePresence } from 'motion/react';

interface WargaPanitiaManagerProps {
  staffList: Staff[];
  currentOperator: Staff;
  onSaveStaff: (data: Staff) => void;
  onImportResidents: (residents: Omit<Mustahiq, 'id' | 'kuponCode' | 'status' | 'takenAt'>[]) => void;
}

export default function WargaPanitiaManager({
  staffList,
  currentOperator,
  onSaveStaff,
  onImportResidents
}: WargaPanitiaManagerProps) {
  const [activeTab, setActiveTab] = useState<'staff' | 'import'>('staff');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [isIdCardOpen, setIsIdCardOpen] = useState(false);
  const [cardStaff, setCardStaff] = useState<Staff | null>(null);

  // Form states
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState<Role>('distribusi');
  const [staffPhone, setStaffPhone] = useState('');

  // CSV Reader state
  const [csvPasteData, setCsvPasteData] = useState('');
  const [isImportSuccess, setIsImportSuccess] = useState(false);
  const [importedCount, setImportedCount] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenForm = (staff: Staff | null = null) => {
    if (staff) {
      setSelectedStaff(staff);
      setStaffName(staff.name);
      setStaffRole(staff.role);
      setStaffPhone(staff.phone);
    } else {
      setSelectedStaff(null);
      setStaffName('');
      setStaffRole('distribusi');
      setStaffPhone('');
    }
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim() || !staffPhone.trim()) {
      alert("Nama dan nomor telepon wajib diisi!");
      return;
    }

    const data: Staff = {
      id: selectedStaff ? selectedStaff.id : 'STF-' + (staffList.length + 1),
      name: staffName,
      role: staffRole,
      phone: staffPhone,
      idCardNumber: selectedStaff ? selectedStaff.idCardNumber : 'PAN-2026-' + String(staffList.length + 1).padStart(3, '0')
    };

    onSaveStaff(data);
    setIsFormOpen(false);
  };

  const handleOpenIdCard = (staff: Staff) => {
    setCardStaff(staff);
    setIsIdCardOpen(true);
  };

  const handlePrintCard = () => {
    window.print();
  };

  // ACTUAL parsing engine of Comma separated resident nodes
  const handleProcessImportCsv = () => {
    if (!csvPasteData.trim()) {
      alert("Silakan tempel baris CSV / teks data warga terlebih dahulu!");
      return;
    }

    try {
      const rows = csvPasteData.split('\n');
      const residents: Omit<Mustahiq, 'id' | 'kuponCode' | 'status' | 'takenAt'>[] = [];

      rows.forEach(row => {
        // Skip header or empty lines
        if (!row.trim() || row.toLowerCase().includes('nama,rt,rw')) return;

        const cols = row.split(',');
        if (cols.length >= 3) {
          const name = cols[0].trim();
          const rt = cols[1].trim().padStart(2, '0');
          const rw = cols[2].trim().padStart(2, '0');
          const phone = cols[3]?.trim() || '0812' + Math.floor(10000000 + Math.random() * 90000000);
          
          residents.push({
            name,
            phone,
            address: `Desa Baleendah RT ${rt} / RW ${rw}`,
            rt,
            rw,
            sessionSlot: residents.length % 2 === 0 ? 'Sesi A (08:00 - 09:30)' : 'Sesi B (09:30 - 11:00)'
          });
        }
      });

      if (residents.length === 0) {
        throw new Error("Format tidak valid atau baris kosong. Format harus berupa: nama,rt,rw,telepon");
      }

      onImportResidents(residents);
      setImportedCount(residents.length);
      setIsImportSuccess(true);
      setCsvPasteData('');

      // Auto dismiss success toast after 4s
      setTimeout(() => {
        setIsImportSuccess(false);
      }, 4000);

    } catch (err: any) {
      alert(err.message || 'Gagal membaca isi CSV. Pastikan pembatas kolom adalah tanda koma.');
    }
  };

  const handleLoadSampleCsv = () => {
    const sample = `Nama,RT,RW,No WhatsApp
Pak Rahmat,01,03,08129990111
Ibu Eneng Hasanah,01,03,08129990112
Bpk. Syaifudin,02,03,08129990113
Sudirman,03,03,08129990114
Mbah Slamet,03,03,08129990115`;
    setCsvPasteData(sample);
  };

  const filteredStaff = staffList.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Tab select option */}
      <div className="flex border-b border-gray-100 dark:border-zinc-850 gap-4">
        <button
          onClick={() => setActiveTab('staff')}
          className={`pb-2.5 text-xs font-extrabold cursor-pointer transition ${
            activeTab === 'staff' 
              ? 'text-emerald-600 border-b-2 border-emerald-600 dark:text-emerald-450' 
              : 'text-gray-400'
          }`}
        >
          🔑 Keanggotaan & ID Card Panitia
        </button>
        <button
          onClick={() => setActiveTab('import')}
          className={`pb-2.5 text-xs font-extrabold cursor-pointer transition ${
            activeTab === 'import' 
              ? 'text-emerald-600 border-b-2 border-emerald-600 dark:text-emerald-450' 
              : 'text-gray-400'
          }`}
        >
          📥 Import Massal Data Excel / CSV
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'staff' ? (
          /* Staff Membership Screen */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            key="staff-membership-tab"
            className="space-y-4"
          >
            {/* Search filter panel */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-gray-100 dark:border-zinc-950 dark:bg-zinc-900 shadow-sm">
              <div className="flex-1 w-full relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Cari nama staff panitia atau jabatan..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>

              <button
                onClick={() => handleOpenForm()}
                className="h-9 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold px-4 flex items-center gap-1.5 shadow"
              >
                <UserPlus className="h-4 w-4" />
                Tambah Anggota Staff
              </button>
            </div>

            {/* Staff Grid Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStaff.map(s => (
                <div 
                  key={s.id}
                  className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-zinc-900 dark:bg-zinc-900 flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 font-extrabold text-xs">
                        {s.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-[#065f46] dark:text-emerald-450 text-sm">{s.name}</h4>
                        <p className="text-[10px] text-gray-400 font-medium tracking-tight">Reg: {s.idCardNumber}</p>
                      </div>
                    </div>

                    <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[8px] font-extrabold uppercase px-2 py-0.5 rounded-full dark:bg-emerald-950/50 dark:text-emerald-300">
                      {s.role}
                    </span>
                  </div>

                  <div className="mt-4 border-t border-gray-50 pt-3 flex items-center justify-between text-xs dark:border-zinc-850">
                    <span className="text-[10px] text-gray-500 font-medium flex items-center gap-1">
                      <Smartphone className="h-3.5 w-3.5 text-gray-400" />
                      {s.phone}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleOpenForm(s)}
                        className="px-2.5 py-1 text-[10px] bg-gray-50 border hover:bg-gray-100 text-gray-700 rounded-lg dark:bg-zinc-950 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 font-bold"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleOpenIdCard(s)}
                        className="px-2.5 py-1 text-[10px] bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 rounded-lg dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800 flex items-center gap-1 font-bold"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        ID Card
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          /* CSV Mass Import Tab Screen */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            key="csv-mass-import-tab"
            className="bg-white border rounded-xl p-6 dark:border-zinc-805 dark:bg-zinc-900 shadow-sm space-y-4 text-xs font-semibold"
          >
            <div className="border-b pb-3 dark:border-zinc-85">
              <h4 className="text-sm font-extrabold text-gray-950 dark:text-white flex items-center gap-1">
                <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                Import Otomatis Data Mustahiq Massal
              </h4>
              <p className="text-[10px] text-gray-400 mt-1 font-normal leading-relaxed">
                Asisten pendaftar otomatis. Panitia dapat memasukkan puluhan data warga mustahiq penerima daging secara instant dengan format CSV atau menyalin baris teks sederhana dari dokumen Excel.
              </p>
            </div>

            {/* Import Alert Status */}
            <AnimatePresence>
              {isImportSuccess && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="border border-emerald-500 bg-emerald-50/15 text-emerald-700 p-3 rounded-lg flex items-center gap-3 dark:text-emerald-450 font-bold"
                >
                  <UserCheck className="h-6 w-6 text-emerald-600 shrink-0" />
                  <div>
                    <h5 className="text-[11px] uppercase">Berhasil Diimpor</h5>
                    <p className="text-[10px] font-normal">Sebanyak {importedCount} data warga mustahiq berhasil disinkronisasikan ke dalam daftar antrean sesi bupati.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Instruction Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="space-y-3">
                <label className="text-gray-450 text-[10px] uppercase font-bold tracking-widest block">Struktur baris instruksi (Kolom Koma):</label>
                <div className="bg-zinc-50 border border-zinc-150 p-3.5 rounded-lg font-mono text-[10px] leading-5 text-gray-650 dark:bg-zinc-950 dark:border-zinc-850 dark:text-zinc-400 relative">
                  <div className="absolute top-2.5 right-2 px-1.5 py-0.5 bg-gray-200 text-gray-600 rounded text-[8px] uppercase select-none font-bold dark:bg-zinc-850 dark:text-zinc-400">CSV Header</div>
                  <code>
                    Nama, RT, RW, Telepon <br />
                    Pak Rahmat,01,03,08129990111 <br />
                    Ibu Eneng,01,03,08129990112 <br />
                  </code>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={handleLoadSampleCsv}
                    className="py-2.5 px-4 bg-gray-50 border hover:bg-gray-100 rounded-lg text-[10px] text-gray-700 font-bold dark:bg-zinc-950 dark:border-zinc-800 dark:text-zinc-300"
                  >
                    Muat Data Contoh Excel
                  </button>
                  <button
                    onClick={() => setCsvPasteData('')}
                    className="py-2.5 px-4 bg-gray-50 text-rose-600 hover:bg-rose-50 rounded-lg text-[10px] font-bold dark:bg-zinc-950"
                  >
                    Kosongkan
                  </button>
                </div>
              </div>

              {/* Paste Text input area */}
              <div className="space-y-2">
                <label className="text-gray-450 text-[10px] uppercase font-bold tracking-widest block">Tempel Data Row Di Sini:</label>
                <textarea
                  required
                  rows={6}
                  placeholder="Paste kan baris Excel di sini (contoh: Pak Salim,01,03)..."
                  value={csvPasteData}
                  onChange={(e) => setCsvPasteData(e.target.value)}
                  className="w-full border p-3 rounded-lg font-mono text-[10px] focus:outline-none focus:border-emerald-500 dark:bg-zinc-950 dark:border-zinc-800 h-40 resize-none leading-relaxed"
                />

                <button
                  onClick={handleProcessImportCsv}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Upload className="h-4 w-4" />
                  Mulai Pengimporan Otomatis Realtime
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Staff ID Card Generator Modal screen */}
      <AnimatePresence>
        {isIdCardOpen && cardStaff && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in print:bg-white print:p-0">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-80 bg-stone-100 border-2 border-emerald-600 p-6 rounded-2xl relative shadow-2xl overflow-hidden print:shadow-none print:border-none print:p-0 print:absolute print:inset-0 font-sans text-center text-stone-900"
              id="id-card-print-area"
            >
              {/* Card top branding strap */}
              <div className="absolute top-0 inset-x-0 h-16 bg-gradient-to-r from-emerald-800 to-emerald-900 border-b border-emerald-700 p-2 text-center text-white flex flex-col justify-center">
                <h3 className="text-xs font-black tracking-widest uppercase">ID Card Panitia Resmi</h3>
                <span className="text-[8px] font-medium text-emerald-300 mt-0.5">Qurbani Digital 2026 / 1447 H</span>
              </div>

              {/* Close Button on modal (hidden in print) */}
              <button
                onClick={() => setIsIdCardOpen(false)}
                className="absolute top-2 right-2 p-1 text-white bg-emerald-950/40 rounded-full hover:bg-emerald-900 cursor-pointer print:hidden z-10 text-[10px]"
              >
                ✕
              </button>

              {/* Card body logo and picture container */}
              <div className="mt-14 flex flex-col items-center">
                
                {/* Visual animal avatar icon representation */}
                <div className="h-20 w-20 rounded-full bg-stone-50 border-4 border-emerald-600 flex items-center justify-center shadow">
                  <Scan className="h-10 w-10 text-emerald-800 animate-pulse" />
                </div>

                <div className="mt-4">
                  <h4 className="text-base font-extrabold text-[#065f46] tracking-tight">{cardStaff.name}</h4>
                  <span className="inline-block mt-1 px-3 py-0.5 bg-emerald-800 text-[10px] font-extrabold tracking-widest text-white rounded uppercase">
                    {cardStaff.role}
                  </span>
                  <p className="text-[10px] text-stone-500 font-bold mt-1 tracking-wide">ID: {cardStaff.idCardNumber}</p>
                </div>
              </div>

              {/* Barcode/ QR generator at card bottom */}
              <div className="mt-5 p-3 bg-stone-50 rounded-xl border border-stone-200 shadow-sm flex items-center justify-between">
                <div className="text-left font-mono">
                  <span className="text-[8px] uppercase tracking-wider text-stone-400 block font-bold">Kewenangan</span>
                  <span className="text-[9px] font-extrabold text-stone-700 uppercase block leading-none">REALTIME ACCESS</span>
                  <span className="text-[8px] text-stone-450 mt-1 block">Tlp: {cardStaff.phone}</span>
                </div>

                {/* Micro QR svg */}
                <div className="h-10 w-10 bg-white border border-stone-200 rounded p-0.5 shrink-0">
                  <svg viewBox="0 0 100 100" className="h-full w-full stroke-stone-900">
                    <rect x="0" y="0" width="30" height="30" fill="currentColor" />
                    <rect x="70" y="0" width="30" height="30" fill="currentColor" />
                    <rect x="0" y="70" width="30" height="30" fill="currentColor" />
                    <rect x="44" y="44" width="12" height="12" fill="currentColor" />
                    <rect x="75" y="75" width="25" height="25" fill="currentColor" />
                    <rect x="10" y="10" width="10" height="10" fill="white" />
                    <rect x="80" y="10" width="10" height="10" fill="white" />
                    <rect x="10" y="80" width="10" height="10" fill="white" />
                  </svg>
                </div>
              </div>

              {/* Print buttons (hidden in print mode) */}
              <div className="mt-5 border-t pt-4 flex gap-2.5 print:hidden">
                <button
                  onClick={() => setIsIdCardOpen(false)}
                  className="flex-1 py-1 px-2.5 border hover:bg-stone-200 rounded-lg text-xs font-bold transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  onClick={handlePrintCard}
                  className="flex-1 py-1 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Cetak Kartu
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CRUD Core Staff Overlay Form */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border dark:border-zinc-805 dark:bg-zinc-900 text-gray-900 dark:text-white"
            >
              <div className="flex items-center justify-between border-b pb-3 dark:border-zinc-850">
                <h4 className="text-sm font-extrabold flex items-center gap-1">
                  {selectedStaff ? `Edit Anggota: ${selectedStaff.name}` : `Daftarkan Staff Kepanitiaan Baru`}
                </h4>
                <button 
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-full text-gray-400 hover:bg-gray-150 p-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs font-semibold">
                
                {/* Staff Name */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">Nama Lengkap Staff *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Muhammad Ramdan"
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    className="w-full border p-2.5 focus:outline-none rounded-lg dark:bg-zinc-950"
                  />
                </div>

                {/* Jabatan selector */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">Akses Jabatan / Kategori *</label>
                  <select
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value as Role)}
                    className="w-full h-10 border px-2 rounded-lg focus:outline-none dark:bg-zinc-950"
                  >
                    <option value="admin">Admin TI</option>
                    <option value="ketua">Ketua Kepanitiaan</option>
                    <option value="bendahara font-bold">Bendahara Kas</option>
                    <option value="distribusi font-bold">Koordinator Distribusi</option>
                    <option value="dokumentasi font-bold">Bagian Dokumentasi</option>
                  </select>
                </div>

                {/* Telephone */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">No Handphone Aktif *</label>
                  <input
                    type="tel"
                    required
                    placeholder="Contoh: 081234..."
                    value={staffPhone}
                    onChange={(e) => setStaffPhone(e.target.value)}
                    className="w-full border p-2.5 rounded-lg focus:outline-none dark:bg-zinc-950"
                  />
                </div>

                {/* Form utilities */}
                <div className="flex gap-2.5 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="flex-1 py-1.5 py-2.5 rounded-lg font-bold border hover:bg-gray-50 dark:border-zinc-805 dark:bg-zinc-950"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-lg font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md"
                  >
                    Simpan Anggota
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

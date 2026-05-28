/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, 
  MapPin, 
  UserCheck, 
  Clock, 
  Plus, 
  X, 
  QrCode, 
  CheckCircle, 
  AlertOctagon, 
  Info,
  Calendar,
  Sparkles,
  Barcode,
  Smile
} from 'lucide-react';
import { Mustahiq, KuponStatus, Staff } from '../types/qurban';
import { motion, AnimatePresence } from 'motion/react';

interface MustahiqProps {
  mustahiqList: Mustahiq[];
  currentOperator: Staff;
  onSaveMustahiq: (data: Mustahiq) => void;
  onDeleteMustahiq: (id: string) => void;
  onClaimVoucher: (kuponCode: string) => { success: boolean; message: string; data?: Mustahiq };
}

export default function MustahiqManager({
  mustahiqList,
  currentOperator,
  onSaveMustahiq,
  onDeleteMustahiq,
  onClaimVoucher
}: MustahiqProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRt, setFilterRt] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | KuponStatus>('all');
  
  // Scanning State
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scanInputCode, setScanInputCode] = useState('');
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string; data?: Mustahiq } | null>(null);

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formRt, setFormRt] = useState('01');
  const [formRw, setFormRw] = useState('03');
  const [formSession, setFormSession] = useState('Sesi A (08:00 - 09:30)');

  // Count allocations per session (Maksimal 50 orang per sesi)
  const getSessionCount = (sessionName: string) => {
    return mustahiqList.filter(m => m.sessionSlot === sessionName).length;
  };

  const getRtOptions = () => {
    const rts = new Set(mustahiqList.map(m => m.rt));
    return ['all', ...Array.from(rts)].sort();
  };

  const filteredMustahiq = mustahiqList.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        m.kuponCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        m.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchRt = filterRt === 'all' || m.rt === filterRt;
    const matchStatus = filterStatus === 'all' || m.status === filterStatus;
    return matchSearch && matchRt && matchStatus;
  });

  const handleOpenForm = () => {
    setFormName('');
    setFormPhone('');
    setFormAddress('');
    setFormRt('01');
    setFormRw('03');
    // Intelligent auto session allocation (if Sesi A is full or has 50 spots, fallback or suggest next)
    if (getSessionCount('Sesi A (08:00 - 09:30)') < 50) {
      setFormSession('Sesi A (08:00 - 09:30)');
    } else if (getSessionCount('Sesi B (09:30 - 11:00)') < 50) {
      setFormSession('Sesi B (09:30 - 11:00)');
    } else {
      setFormSession('Sesi C (01:00 - 14:30)');
    }
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formAddress.trim()) {
      alert("Nama warga dan alamat harus diisikan!");
      return;
    }

    const mCount = getSessionCount(formSession);
    if (mCount >= 50) {
      if (!confirm(`Sesi pemilihan ${formSession} sudah memenuhi batas kapasitas maksimal (50 orang). Tetap daftarkan?`)) {
        return;
      }
    }

    const data: Mustahiq = {
      id: 'MST-' + Date.now().toString().slice(-4),
      name: formName,
      phone: formPhone ? formPhone : '0812' + Math.floor(10000000 + Math.random() * 90000000),
      address: `${formAddress} RT ${formRt} / RW ${formRw}`,
      rt: formRt,
      rw: formRw,
      sessionSlot: formSession,
      kuponCode: 'KUP-W-' + Math.floor(100 + Math.random() * 900),
      status: 'belum_diambil',
      takenAt: null
    };

    onSaveMustahiq(data);
    setIsFormOpen(false);
  };

  const handleProcessScan = (codeToScan: string) => {
    if (!codeToScan.trim()) return;
    const res = onClaimVoucher(codeToScan.trim());
    setScanResult(res);
    setScanInputCode(''); // clear input
  };

  return (
    <div className="space-y-6">
      
      {/* Session stats alert bars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {['Sesi A (08:00 - 09:30)', 'Sesi B (09:30 - 11:00)', 'Sesi C (01:00 - 14:30)'].map((sess) => {
          const cnt = getSessionCount(sess);
          const limit = 50;
          const percent = Math.min(100, Math.round((cnt / limit) * 100));
          return (
            <div key={sess} className="bg-white border rounded-xl p-4 dark:border-zinc-805 dark:bg-zinc-900 shadow-sm">
              <div className="flex items-center justify-between text-xs mb-1.5 label text-gray-500 dark:text-zinc-400 font-bold">
                <span>{sess}</span>
                <span className={cnt >= 45 ? 'text-rose-600 font-extrabold' : 'text-emerald-600'}>
                  {cnt} / {limit} Kontestan ({percent}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-zinc-800 overflow-hidden relative">
                <div 
                  className={`h-full rounded-full ${
                    cnt >= limit ? 'bg-rose-500 animate-pulse' : 'bg-emerald-600'
                  }`} 
                  style={{ width: `${percent}%` }} 
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Control Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-gray-100 dark:border-zinc-950 dark:bg-zinc-900 shadow-sm">
        
        {/* Universal Search Box */}
        <div className="flex-1 w-full relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search warga, RT/RW, kupon..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-lg focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
          />
        </div>

        {/* Action triggers */}
        <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
          <select 
            value={filterRt} 
            onChange={(e) => setFilterRt(e.target.value)}
            className="h-9 border border-gray-200 rounded-lg text-[11px] px-2 px-2.5 font-bold dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
          >
            <option value="all">Semua Blok RT</option>
            {getRtOptions().filter(r => r !== 'all').map(rt => (
              <option key={rt} value={rt}>RT {rt}</option>
            ))}
          </select>

          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="h-9 border border-gray-200 rounded-lg text-[11px] px-2.5 font-bold dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
          >
            <option value="all">Status Paketan</option>
            <option value="belum_diambil">Belum Diambil</option>
            <option value="sudah_diambil">Sudah Diambil</option>
          </select>

          {/* Core scan coupon button */}
          <button
            onClick={() => {
              setScanResult(null);
              setIsScannerOpen(true);
            }}
            className="h-9 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold px-4 flex items-center gap-1.5 shadow-md hover:scale-105 transition cursor-pointer"
          >
            <QrCode className="h-4 w-4 animate-pulse" />
            Scanner Kamera (QR)
          </button>

          {/* Add Mustahiq */}
          <button
            onClick={handleOpenForm}
            className="h-9 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-lg text-xs font-bold px-4 flex items-center gap-1.5 dark:bg-zinc-800 dark:text-zinc-200 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Warna Mustahiq Baru
          </button>
        </div>
      </div>

      {/* Main Database Table Listing */}
      <div className="rounded-xl border border-gray-100 bg-white shadow-sm dark:border-zinc-900 dark:bg-zinc-900 overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 dark:bg-zinc-950 dark:border-zinc-850 text-gray-500 font-extrabold uppercase text-[10px] tracking-wider">
              <th className="py-3.5 px-4">Nama Penerima</th>
              <th className="py-3.5 px-4">Alamat RT/RW</th>
              <th className="py-3.5 px-4">Sesi Waktu</th>
              <th className="py-3.5 px-4 font-mono">Kode Kupon</th>
              <th className="py-3.5 px-4">Status Klaim</th>
              <th className="py-3.5 px-4">Penerimaan</th>
              <th className="py-3.5 px-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-zinc-850 font-semibold text-gray-950 dark:text-white">
            {filteredMustahiq.length > 0 ? (
              filteredMustahiq.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50/50 dark:hover:bg-zinc-950/20 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-800 font-extrabold text-[10px] uppercase dark:bg-emerald-950 dark:text-emerald-300">
                        {m.name.slice(0, 2)}
                      </div>
                      <div>
                        <p className="font-extrabold">{m.name}</p>
                        <p className="text-[10px] text-gray-400 font-medium">{m.phone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-500 dark:text-zinc-400 italic font-medium">
                    {m.address}
                  </td>
                  <td className="py-3 px-4 text-gray-500 dark:text-zinc-400 font-semibold">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-gray-400" />
                      {m.sessionSlot}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-extrabold text-indigo-650 dark:text-indigo-400">
                    {m.kuponCode}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-extrabold border uppercase ${
                      m.status === 'sudah_diambil'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-250 dark:bg-emerald-950/40 dark:text-emerald-400'
                        : 'bg-zinc-100 text-zinc-500 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400'
                    }`}>
                      {m.status === 'sudah_diambil' ? 'SUDAH DIAMBIL' : 'BELUM DIAMBIL'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[10px] font-medium text-gray-400">
                    {m.status === 'sudah_diambil' ? (
                      <div>
                        <p className="font-extrabold text-[#059669]">Jam {new Date(m.takenAt || '').toLocaleTimeString('id-ID')}</p>
                        <p className="text-[9px] text-gray-400">Oleh: {m.verificationStaff || 'Panitia'}</p>
                      </div>
                    ) : (
                      <span className="italic">Proses pending</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => {
                        if (confirm(`Hapus warga ${m.name} RT ${m.rt}?`)) {
                          onDeleteMustahiq(m.id);
                        }
                      }}
                      className="text-stone-400 hover:text-rose-600 transition p-1 hover:bg-stone-50 rounded cursor-pointer"
                    >
                      ❌
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="py-8 text-center text-gray-400 italic">
                  Tidak ada data warga mustahiq yang mencocoki kata kunci pencarian.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* QR CAMERA VIEWER METALLIC MODAL */}
      <AnimatePresence>
        {isScannerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md rounded-2xl bg-zinc-950 p-6 shadow-2xl border border-zinc-800 text-gray-200"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h4 className="text-xs uppercase font-extrabold text-emerald-450 tracking-widest flex items-center gap-1.5">
                  <QrCode className="h-4 w-4" />
                  Terminal Validasi Kupon QR
                </h4>
                <button 
                  onClick={() => setIsScannerOpen(false)}
                  className="rounded-full bg-zinc-900 p-1 hover:bg-zinc-800 text-zinc-400 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Simulated camera scanning box */}
              <div className="relative mt-4 h-48 w-full overflow-hidden rounded-xl border-2 border-emerald-500/30 bg-black flex items-center justify-center select-none">
                
                {/* Visual laser animated red line */}
                <div className="absolute top-0 bottom-0 inset-x-0 bg-gradient-to-b from-transparent via-red-500/20 to-transparent animate-scan z-10" />
                
                {/* Hologram Corner Guides */}
                <span className="absolute top-3 left-3 h-4 w-4 border-t-2 border-l-2 border-emerald-400 rounded-tl" />
                <span className="absolute top-3 right-3 h-4 w-4 border-t-2 border-r-2 border-emerald-400 rounded-tr" />
                <span className="absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-emerald-400 rounded-bl" />
                <span className="absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-emerald-400 rounded-br" />

                <div className="text-center p-4">
                  <Barcode className="h-10 w-10 text-emerald-500/30 mx-auto animate-pulse" />
                  <p className="text-[10px] text-zinc-500 mt-2">Arahkan barcode / QR Kupon warga ke depan kamera.</p>
                </div>
              </div>

              {/* Simulation Helper section allowing to quickly click-scan any registered coupon */}
              <div className="mt-4 p-3 bg-zinc-900 rounded-xl border border-zinc-800">
                <span className="text-[9px] uppercase font-bold text-zinc-400 tracking-wider">Metode Simulasi Cepat (Klik Kupon Warga):</span>
                <div className="mt-2.5 flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                  {mustahiqList.map(currM => (
                    <button
                      key={currM.id}
                      onClick={() => handleProcessScan(currM.kuponCode)}
                      className={`text-[9px] px-2 py-1 rounded font-mono font-bold hover:scale-105 transition cursor-pointer ${
                        currM.status === 'sudah_diambil'
                          ? 'bg-zinc-800 text-zinc-500 line-through'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-900'
                      }`}
                    >
                      {currM.kuponCode} ({currM.name.split(' ').slice(0, 2).join(' ')})
                    </button>
                  ))}
                </div>
              </div>

              {/* Manual Input Search fallback */}
              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  placeholder="Atau ketikkan manual kode kupon..."
                  value={scanInputCode}
                  onChange={(e) => setScanInputCode(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs bg-zinc-900 border border-zinc-800 rounded-lg focus:outline-none focus:border-emerald-500 text-white"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleProcessScan(scanInputCode);
                  }}
                />
                <button
                  onClick={() => handleProcessScan(scanInputCode)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition"
                >
                  Proses
                </button>
              </div>

              {/* Audit/Verification Results banner */}
              <AnimatePresence>
                {scanResult && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className={`mt-4 p-4 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 overflow-hidden ${
                      scanResult.success
                        ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                        : 'bg-rose-950/40 border-rose-900 text-rose-300'
                    }`}
                  >
                    {scanResult.success ? (
                      <CheckCircle className="h-5 w-5 shrink-0 text-emerald-400" />
                    ) : (
                      <AlertOctagon className="h-5 w-5 shrink-0 text-rose-450" />
                    )}
                    <div>
                      <h5 className="font-extrabold uppercase text-[10px]">{scanResult.success ? 'Kupon Valid' : 'Validasi Gagal'}</h5>
                      <p className="mt-0.5 font-medium">{scanResult.message}</p>
                      {scanResult.data && (
                        <div className="mt-2 text-[10px] text-zinc-450 border-t border-zinc-800 pt-1.5">
                          <strong>Warga:</strong> {scanResult.data.name} <br />
                          <strong>Alamat:</strong> {scanResult.data.address} <br />
                          <strong>Sesi:</strong> {scanResult.data.sessionSlot}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mustahiq registration form Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-zinc-900 border dark:border-zinc-800 text-gray-900 dark:text-white"
            >
              <div className="flex items-center justify-between border-b pb-3 dark:border-zinc-850">
                <h4 className="text-sm font-extrabold flex items-center gap-1">
                  <Smile className="h-4 w-4 text-emerald-500" />
                  Registrasi Mustahiq (Warga Penerima Daging)
                </h4>
                <button 
                  onClick={() => setIsFormOpen(false)}
                  className="p-1 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs font-semibold">
                
                {/* Nama mustahiq */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">Nama Lengkap Warga *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Bpk. Joko Driyono"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full border p-2.5 rounded-lg focus:outline-none focus:border-emerald-500 dark:bg-zinc-950 dark:border-zinc-800"
                  />
                </div>

                {/* Phone mustahiq */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase block">No. Telp / WhatsApp Warga (Untuk info sesi)</label>
                  <input
                    type="tel"
                    placeholder="Contoh: 081234..."
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full border p-2.5 rounded-lg focus:outline-none focus:border-emerald-500 dark:bg-zinc-950 dark:border-zinc-800"
                  />
                </div>

                {/* Address mustahiq */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">Alamat Kampung / Jalan *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Perumahan Indah Permai"
                    value={formAddress}
                    onChange={(e) => setFormAddress(e.target.value)}
                    className="w-full border p-2.5 rounded-lg focus:outline-none focus:border-emerald-500 dark:bg-zinc-950 dark:border-zinc-800"
                  />
                </div>

                {/* RT & RW mapping */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-gray-450 text-[10px] uppercase">Rukun Tetangga (RT) *</label>
                    <select
                      value={formRt}
                      onChange={(e) => setFormRt(e.target.value)}
                      className="w-full h-10 border px-2 focus:outline-none focus:border-emerald-500 rounded-lg dark:bg-zinc-950 dark:border-zinc-800"
                    >
                      <option value="01">RT 01</option>
                      <option value="02">RT 02</option>
                      <option value="03">RT 03</option>
                      <option value="04">RT 04</option>
                      <option value="05">RT 05</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-gray-450 text-[10px] uppercase">Rukun Warga (RW)</label>
                    <input
                      type="text"
                      required
                      value={formRw}
                      onChange={(e) => setFormRw(e.target.value)}
                      className="w-full h-10 border px-2.5 rounded-lg focus:outline-none dark:bg-zinc-950 dark:border-zinc-800"
                    />
                  </div>
                </div>

                {/* Sesi waktu selector (maks 50) */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase flex justify-between">
                    <span>Sesi Distribusi Hari-H *</span>
                    <span className="text-emerald-600 font-bold">Limit: 50 paket/sesi</span>
                  </label>
                  <select
                    value={formSession}
                    onChange={(e) => setFormSession(e.target.value)}
                    className="w-full h-10 border px-2 rounded-lg focus:outline-none focus:border-emerald-500 dark:bg-zinc-950 dark:border-zinc-800"
                  >
                    <option value="Sesi A (08:00 - 09:30)">Sesi A (08:00 - 09:30) - Terisi {getSessionCount('Sesi A (08:00 - 09:30)')} Orang</option>
                    <option value="Sesi B (09:30 - 11:00)">Sesi B (09:30 - 11:00) - Terisi {getSessionCount('Sesi B (09:30 - 11:00)')} Orang</option>
                    <option value="Sesi C (01:00 - 14:30)">Sesi C (01:00 - 14:30) - Terisi {getSessionCount('Sesi C (01:00 - 14:30)')} Orang</option>
                  </select>
                </div>

                {/* Disclaimer/Warning */}
                <div className="bg-amber-50/20 text-[10px] p-2.5 rounded-lg border border-amber-500/10 text-gray-500 dark:text-zinc-400 flex items-start gap-1.5">
                  <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Pastikan ketersediaan kupon mencukupi porsi daging. Setiap pendaftar berhak atas 1 paket daging qurban utama seberat 1.5 - 2 Kg.
                  </span>
                </div>

                {/* Form Buttons */}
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
                    Registrasi Warga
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

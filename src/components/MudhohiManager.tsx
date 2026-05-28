/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Search, 
  Plus, 
  Smartphone, 
  CheckCircle, 
  Clock, 
  Printer, 
  FileCheck, 
  X, 
  Upload, 
  AlertCircle, 
  DollarSign,
  User,
  ExternalLink,
  MessageSquare
} from 'lucide-react';
import { Mudhohi, PaymentStatus, AnimalType, Staff } from '../types/qurban';
import { motion, AnimatePresence } from 'motion/react';

interface MudhohiManagerProps {
  mudhohiList: Mudhohi[];
  currentOperator: Staff;
  onSaveMudhohi: (data: Mudhohi) => void;
  onDeleteMudhohi: (id: string) => void;
}

export default function MudhohiManager({
  mudhohiList,
  currentOperator,
  onSaveMudhohi,
  onDeleteMudhohi
}: MudhohiManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | AnimalType>('all');
  const [filterPayment, setFilterPayment] = useState<'all' | PaymentStatus>('all');
  
  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedMudhohi, setSelectedMudhohi] = useState<Mudhohi | null>(null);
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  const [certMudhohi, setCertMudhohi] = useState<Mudhohi | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAnimalType, setFormAnimalType] = useState<AnimalType>('sapi');
  const [formGroupId, setFormGroupId] = useState('');
  const [formAmountPaid, setFormAmountPaid] = useState<number>(3500000);
  const [formPaymentStatus, setFormPaymentStatus] = useState<PaymentStatus>('pending');
  const [formNotes, setFormNotes] = useState('');
  const [formProofUrl, setFormProofUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter list
  const filteredList = mudhohiList.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        m.phone.includes(searchTerm) || 
                        m.kuponCode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchType = filterType === 'all' || m.animalType === filterType;
    const matchPayment = filterPayment === 'all' || m.paymentStatus === filterPayment;
    return matchSearch && matchType && matchPayment;
  });

  const handleOpenForm = (mudhohi: Mudhohi | null = null) => {
    if (mudhohi) {
      setSelectedMudhohi(mudhohi);
      setFormName(mudhohi.name);
      setFormPhone(mudhohi.phone);
      setFormAnimalType(mudhohi.animalType);
      setFormGroupId(mudhohi.animalGroupId || '');
      setFormAmountPaid(mudhohi.amountPaid);
      setFormPaymentStatus(mudhohi.paymentStatus);
      setFormNotes(mudhohi.notes || '');
      setFormProofUrl(mudhohi.paymentProofUrl);
    } else {
      setSelectedMudhohi(null);
      setFormName('');
      setFormPhone('');
      setFormAnimalType('sapi');
      setFormGroupId('');
      setFormAmountPaid(3500000); // 3.5 Juta default Sapi
      setFormPaymentStatus('pending');
      setFormNotes('');
      setFormProofUrl(null);
    }
    setIsFormOpen(true);
  };

  const handleAnimalTypeChange = (type: AnimalType) => {
    setFormAnimalType(type);
    // Automatic nominal suggestion based on standard premium pricing
    setFormAmountPaid(type === 'sapi' ? 3500000 : 3000000);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const fakeUrl = URL.createObjectURL(file);
      setFormProofUrl(fakeUrl);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const fakeUrl = URL.createObjectURL(file);
      setFormProofUrl(fakeUrl);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPhone.trim()) {
      alert("Nama dan nomor handphone wajib diisi!");
      return;
    }

    const mData: Mudhohi = {
      id: selectedMudhohi ? selectedMudhohi.id : 'MDH-' + Date.now().toString().slice(-4),
      name: formName,
      phone: formPhone,
      animalType: formAnimalType,
      animalGroupId: formGroupId ? formGroupId : null,
      weightEstimated: formAnimalType === 'sapi' ? 350 : 40,
      amountPaid: Number(formAmountPaid),
      paymentStatus: formPaymentStatus,
      paymentProofUrl: formProofUrl,
      registrationDate: selectedMudhohi ? selectedMudhohi.registrationDate : new Date().toISOString().split('T')[0],
      kuponCode: selectedMudhohi ? selectedMudhohi.kuponCode : 'KUP-M-' + Math.floor(100 + Math.random() * 900),
      notes: formNotes
    };

    onSaveMudhohi(mData);
    setIsFormOpen(false);
  };

  const handlePrintCertificate = (mudhohi: Mudhohi) => {
    setCertMudhohi(mudhohi);
    setIsCertificateOpen(true);
  };

  const handleDownloadPDFMock = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Search and Filters Layout */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-gray-100 dark:border-zinc-950 dark:bg-zinc-900 shadow-sm">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search Mudhohi, Phone, Kupon..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-lg focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Animal Type Selector */}
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value as any)}
            className="h-9 border border-gray-200 rounded-lg text-[11px] px-2.5 font-bold dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
          >
            <option value="all">Semua Hewan</option>
            <option value="sapi">Sapi</option>
            <option value="kambing">Kambing</option>
          </select>

          {/* Payment Status Selector */}
          <select 
            value={filterPayment} 
            onChange={(e) => setFilterPayment(e.target.value as any)}
            className="h-9 border border-gray-200 rounded-lg text-[11px] px-2.5 font-bold dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
          >
            <option value="all">Semua Status Bayar</option>
            <option value="verified">Verified (Lunas)</option>
            <option value="pending">Pending Verifikasi</option>
            <option value="unpaid">Belum Bayar</option>
          </select>

          {/* Create Member Button */}
          <button
            onClick={() => handleOpenForm()}
            className="h-9 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold px-4 flex items-center gap-1.5 shadow-md shadow-emerald-600/10 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Mudhohi Baru
          </button>
        </div>
      </div>

      {/* Grid of Mudhohi Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredList.map((m) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              key={m.id}
              className="group relative overflow-hidden rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-zinc-900 dark:bg-zinc-900 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold tracking-widest text-emerald-600 uppercase dark:text-emerald-400">
                    {m.id} • {m.animalType.toUpperCase()}
                  </span>
                  <h3 className="text-sm font-extrabold text-gray-900 group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-400 transition-colors">
                    {m.name}
                  </h3>
                  <p className="text-[11px] text-gray-400 flex items-center gap-1.5 mt-0.5">
                    <Smartphone className="h-3 w-3 text-gray-400" />
                    {m.phone}
                  </p>
                </div>
                
                {/* Visual Status Tag */}
                <div className="text-right">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase border ${
                    m.paymentStatus === 'verified' 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400' 
                      : m.paymentStatus === 'pending'
                        ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400'
                        : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-955/30 dark:text-rose-450'
                  }`}>
                    {m.paymentStatus === 'verified' ? 'LUNAS (VERIFIED)' : m.paymentStatus === 'pending' ? 'PENDING' : 'BELUM BAYAR'}
                  </span>
                  <span className="block text-[8px] font-mono text-gray-400 mt-1">{m.registrationDate}</span>
                </div>
              </div>

              {/* Dynamic QR Voucher badge simulation */}
              <div className="mt-4 p-3 rounded-lg bg-zinc-50 border border-zinc-100 dark:bg-zinc-950/40 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-mono text-gray-450 uppercase tracking-widest block">Kupon Digital</span>
                  <span className="text-xs font-mono font-extrabold text-gray-900 dark:text-zinc-200 uppercase tracking-wide">
                    {m.kuponCode}
                  </span>
                  {m.animalGroupId && (
                    <span className="inline-block mt-0.5 bg-emerald-100 text-emerald-800 text-[8px] font-bold px-1.5 py-0.5 rounded dark:bg-emerald-950/60 dark:text-emerald-300">
                      Grup: {m.animalGroupId}
                    </span>
                  )}
                </div>
                
                {/* Simulated neat mini QR matrix path */}
                <div className="h-10 w-10 bg-white border p-1 rounded hover:scale-105 transition-transform shrink-0" title="QR Code Mudhohi">
                  <svg viewBox="0 0 100 100" className="h-full w-full stroke-zinc-900">
                    <rect x="0" y="0" width="30" height="30" fill="currentColor" />
                    <rect x="70" y="0" width="30" height="30" fill="currentColor" />
                    <rect x="0" y="70" width="30" height="30" fill="currentColor" />
                    <rect x="40" y="45" width="20" height="20" fill="currentColor" />
                    <rect x="75" y="75" width="25" height="25" fill="currentColor" />
                    <rect x="10" y="10" width="10" height="10" fill="white" />
                    <rect x="80" y="10" width="10" height="10" fill="white" />
                    <rect x="10" y="80" width="10" height="10" fill="white" />
                  </svg>
                </div>
              </div>

              {/* Action utilities */}
              <div className="mt-4 border-t border-gray-100 dark:border-zinc-850 pt-3 flex items-center justify-between text-xs">
                <span className="font-bold text-gray-800 dark:text-zinc-400">
                  Rp {m.amountPaid.toLocaleString()}
                </span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => handleOpenForm(m)}
                    className="px-2.5 py-1 text-[10px] font-bold text-gray-600 bg-gray-50 border border-gray-100 rounded-lg hover:bg-gray-100 dark:bg-zinc-850 dark:text-zinc-300 dark:border-zinc-800 cursor-pointer"
                  >
                    Edit & Bukti
                  </button>
                  <button
                    onClick={() => handlePrintCertificate(m)}
                    disabled={m.paymentStatus !== 'verified'}
                    className={`px-2.5 py-1 text-[10px] font-bold rounded-lg flex items-center gap-1 transition-colors cursor-pointer ${
                      m.paymentStatus === 'verified'
                        ? 'bg-amber-100 text-amber-800 hover:bg-amber-200 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                        : 'bg-gray-100 text-gray-400 border border-gray-100 dark:bg-zinc-800 dark:text-zinc-500 pointer-events-none'
                    }`}
                    title={m.paymentStatus !== 'verified' ? 'Sertifikat terbit jika pembayaran lunas' : 'Terbit Sertifikat'}
                  >
                    <FileCheck className="h-3.5 w-3.5" />
                    Sertifikat
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("Apakah anda yakin menghapus peserta ini?")) {
                        onDeleteMudhohi(m.id);
                      }
                    }}
                    className="p-1 text-rose-600 hover:text-white dark:hover:bg-rose-900 hover:bg-rose-100 rounded cursor-pointer"
                    title="Hapus"
                  >
                    ❌
                  </button>
                </div>
              </div>

            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* CRUD Overlay Form Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-zinc-900 border dark:border-zinc-800 text-gray-900 dark:text-white"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-zinc-850">
                <h3 className="text-sm font-extrabold">
                  {selectedMudhohi ? `Edit Mudhohi: ${selectedMudhohi.name}` : `Formulir Registrasi Mudhohi Qurban`}
                </h3>
                <button 
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-full p-1 hover:bg-gray-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <X className="h-5 w-5 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs font-semibold">
                
                {/* Name */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">Nama Lengkap Mudhohi *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Bpk. H. Ahmad Gozali"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full border p-2.5 rounded-lg focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">Nomor WhatsApp Aktif (Untuk Notifikasi Hari H) *</label>
                  <input
                    type="tel"
                    required
                    placeholder="Contoh: 0812XXXXXXXX"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full border p-2.5 rounded-lg focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  />
                </div>

                {/* Animal Type Toggle Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-gray-450 text-[10px] uppercase block mb-1">Jenis Hewan Qurban</label>
                    <div className="flex bg-gray-100 p-1 rounded-lg dark:bg-zinc-950">
                      <button
                        type="button"
                        onClick={() => handleAnimalTypeChange('sapi')}
                        className={`flex-1 py-2 rounded-md font-bold transition-all text-center cursor-pointer ${
                          formAnimalType === 'sapi' 
                            ? 'bg-white shadow-sm text-emerald-700 dark:bg-zinc-800 dark:text-emerald-450' 
                            : 'text-gray-400'
                        }`}
                      >
                        🐄 Sapi
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAnimalTypeChange('kambing')}
                        className={`flex-1 py-2 rounded-md font-bold transition-all text-center cursor-pointer ${
                          formAnimalType === 'kambing' 
                            ? 'bg-white shadow-sm text-amber-700 dark:bg-zinc-800 dark:text-amber-450' 
                            : 'text-gray-400'
                        }`}
                      >
                        🐐 Kambing
                      </button>
                    </div>
                  </div>

                  {/* Animal Group Name Mapping */}
                  <div className="space-y-1">
                    <label className="text-gray-450 text-[10px] uppercase block mb-1">Grup Hewan (Opsi)</label>
                    <input
                      type="text"
                      placeholder="Contoh: SAPI-01, KB-02"
                      value={formGroupId}
                      onChange={(e) => setFormGroupId(e.target.value)}
                      className="w-full h-9 border px-2.5 rounded-lg focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Nominal Porsi */}
                  <div className="space-y-1">
                    <label className="text-gray-450 text-[10px] uppercase">Jumlah Iuran (Rp)</label>
                    <input
                      type="number"
                      required
                      value={formAmountPaid}
                      onChange={(e) => setFormAmountPaid(Number(e.target.value))}
                      className="w-full border p-2.5 rounded-lg focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    />
                  </div>

                  {/* Payment Status */}
                  <div className="space-y-1">
                    <label className="text-gray-450 text-[10px] uppercase">Status Registrasi</label>
                    <select
                      value={formPaymentStatus}
                      onChange={(e) => setFormPaymentStatus(e.target.value as any)}
                      className="w-full h-[41px] border px-2.5 rounded-lg focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <option value="pending">Pending Verifikasi</option>
                      <option value="verified">Verified (Lunas)</option>
                      <option value="unpaid">Belum Bayar</option>
                    </select>
                  </div>
                </div>

                {/* Drag-and-drop Image receipt mock loader */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase mb-1 block">Bukti Slip Upload Pembayaran (Khas Bendahara)</label>
                  <div 
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed p-4 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all ${
                      dragActive 
                        ? 'border-emerald-500 bg-emerald-50/15' 
                        : 'border-gray-200 hover:border-emerald-500/50 dark:border-zinc-800 dark:hover:border-zinc-700'
                    }`}
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileSelect} 
                      className="hidden" 
                      accept="image/*"
                    />
                    
                    {formProofUrl ? (
                      <div className="w-full flex items-center justify-between text-xs bg-emerald-50/20 p-2 rounded border border-emerald-500/20 dark:bg-emerald-950/20">
                        <span className="text-emerald-700 dark:text-emerald-450 font-bold truncate pr-3">✓ Slip terunggah dengan aman.png</span>
                        <button 
                          type="button" 
                          onClick={(e) => {
                            e.stopPropagation(); 
                            setFormProofUrl(null);
                          }} 
                          className="text-rose-500 font-extrabold hover:underline"
                        >
                          Hapus BC
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload className="h-6 w-6 text-gray-400 mb-1.5" />
                        <p className="text-[10px] text-gray-500 text-center">
                          Seret foto bukti pembayaran ke sini atau <span className="text-emerald-600 dark:text-emerald-400 font-extrabold underline">klik telusuri file</span>
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {/* Additional Notes */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">Catatan Khusus (Opsi)</label>
                  <textarea
                    placeholder="Contoh: Porsi sepertujuh sapi bapak dkk, daging disisihkan bagian paha belakang..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full border p-2.5 rounded-lg focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white h-16 resize-none"
                  />
                </div>

                {/* Action Submit */}
                <div className="flex gap-2.5 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="flex-1 py-2.5 rounded-lg font-bold border hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer"
                  >
                    Batalkan
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-lg font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    Simpan Mudhohi
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Certificate Viewer Printable Modal Frame */}
      <AnimatePresence>
        {isCertificateOpen && certMudhohi && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm overflow-y-auto animate-fade-in print:p-0 print:bg-white print:backdrop-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl bg-stone-50 border-4 border-amber-600 p-8 shadow-2xl relative rounded-xl font-serif text-center dark:bg-stone-50 text-stone-900 overflow-hidden print:border-none print:shadow-none print:bg-white print:p-0 print:border-0 print:absolute print:inset-0"
              id="certificate-print-area"
            >
              {/* Elegant Royal Border Ornament Overlay with CSS styling */}
              <div className="absolute inset-2 border-2 border-stone-300 pointer-events-none rounded" />
              <div className="absolute inset-3 border border-amber-600/35 pointer-events-none rounded" />

              {/* Medallion Watermark background in PDF */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                <svg className="w-96 h-96 fill-emerald-800" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" />
                  <path d="M50,0 L100,50 L50,100 L0,50 Z" />
                </svg>
              </div>

              {/* Close Button on Modal top bar (hidden in print) */}
              <button
                onClick={() => setIsCertificateOpen(false)}
                className="absolute top-4 right-4 p-1.5 hover:bg-stone-200 rounded-full cursor-pointer text-stone-600 print:hidden z-10"
              >
                <X className="h-6 w-6" />
              </button>

              {/* Logo & Headline */}
              <div className="relative mt-2">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#065f46]">Panitia Kesekretariatan</span>
                <h2 className="text-xl sm:text-2xl font-black text-emerald-900 tracking-wide mt-1 uppercase">
                  Sertifikat Kehormatan Qurban
                </h2>
                <div className="h-0.5 w-40 bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600 mx-auto mt-2" />
              </div>

              <p className="mt-6 text-xs italic text-stone-500 font-sans">
                "Daging-daging unta dan darahnya itu sekali-kali tidak dapat mencapai (keridhaan) Allah, tetapi ketakwaan darimulah yang dapat mencapainya..." (QS. Al-Hajj: 37)
              </p>

              <div className="mt-8">
                <p className="text-stone-450 uppercase text-[10px] font-sans tracking-widest font-extrabold">Dianugerahkan Kepada:</p>
                <h3 className="text-xl sm:text-3xl font-extrabold text-[#047857] my-3 select-all">
                  {certMudhohi.name}
                </h3>
                <div className="inline-block px-3 py-1 bg-emerald-50 border border-emerald-200 text-[#065f46] rounded text-xs uppercase tracking-widest font-sans font-bold">
                  Buku Registrasi: {certMudhohi.id}
                </div>
              </div>

              <div className="mt-8 text-xs leading-relaxed max-w-lg mx-auto font-sans text-stone-600">
                Telah mendaftar, didokumentasikan, dan tuntas melunasi iuran hewan qurban berupa <span className="font-extrabold text-stone-900">1/7 {certMudhohi.animalType.toUpperCase()} ({certMudhohi.animalType === 'sapi' ? 'Sapi Kelompok 1' : 'Kambing Perorangan'})</span> dalam pelaksanaan ibadah penyembelihan Qurban Idul Adha 1447 H / 2026 M.
              </div>

              {/* Certificate Signatures Section */}
              <div className="mt-12 grid grid-cols-3 gap-4 items-end font-sans">
                <div className="text-center">
                  <p className="text-[10px] text-stone-450">Ketua Panitia</p>
                  <p className="font-bold text-stone-900 mt-6 border-b border-stone-300 pb-1 max-w-[120px] mx-auto">H. Syukron</p>
                  <span className="text-[8px] text-stone-400">ID CARD: PAN-002</span>
                </div>

                <div className="flex flex-col items-center justify-center">
                  {/* Dynamic Seal Seal Emblem */}
                  <div className="h-16 w-16 rounded-full border-2 border-emerald-600/60 p-1 bg-stone-50 select-none opacity-85 shadow flex items-center justify-center">
                    <div className="border border-double border-emerald-600 h-full w-full rounded-full flex flex-col items-center justify-center relative">
                      <span className="text-[7px] font-extrabold text-emerald-800 leading-none">PANITIA</span>
                      <span className="text-[6px] font-black text-amber-600 mt-0.5 tracking-wider uppercase">QURBAN</span>
                      <span className="text-[7px] font-extrabold text-emerald-800 mt-0.5">2026</span>
                    </div>
                  </div>
                  <span className="text-[8px] text-stone-400 mt-2">Cap Panitia Resmi</span>
                </div>

                <div className="text-center">
                  <p className="text-[10px] text-stone-450">Digital Stamp QR</p>
                  <div className="flex items-center justify-center mt-3">
                    <div className="h-11 w-11 bg-white border p-0.5 rounded shadow-sm">
                      <svg viewBox="0 0 100 100" className="h-full w-full stroke-zinc-950">
                        <rect x="0" y="0" width="30" height="30" fill="currentColor" />
                        <rect x="70" y="0" width="30" height="30" fill="currentColor" />
                        <rect x="0" y="70" width="30" height="30" fill="currentColor" />
                        <rect x="42" y="42" width="16" height="16" fill="currentColor" />
                        <rect x="75" y="75" width="25" height="25" fill="currentColor" />
                        <rect x="10" y="10" width="10" height="10" fill="white" />
                        <rect x="80" y="10" width="10" height="10" fill="white" />
                        <rect x="10" y="80" width="10" height="10" fill="white" />
                      </svg>
                    </div>
                  </div>
                  <span className="text-[8px] text-[#065f46] font-mono tracking-wider block mt-1">{certMudhohi.kuponCode}</span>
                </div>
              </div>

              {/* Print Action Bottom overlay (hidden in print window) */}
              <div className="mt-8 border-t pt-5 flex items-center justify-end gap-3 print:hidden">
                <button
                  type="button"
                  onClick={() => setIsCertificateOpen(false)}
                  className="px-4 py-2 bg-stone-200 hover:bg-stone-300 font-sans text-xs font-bold text-stone-700 rounded-lg transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPDFMock}
                  className="px-5 py-2 bg-[#059669] hover:bg-[#047857] text-white font-sans text-xs font-bold rounded-lg transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-700/10"
                >
                  <Printer className="h-4 w-4" />
                  Cetak / Download PDF
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

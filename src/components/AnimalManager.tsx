/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Clock, 
  Camera, 
  Trash2, 
  Check, 
  ChevronRight, 
  AlertTriangle, 
  FileCheck, 
  Users,
  Smile,
  CheckCircle,
  HelpCircle,
  Sparkles,
  Info
} from 'lucide-react';
import { AnimalQurban, AnimalType, AnimalStatus, Staff, Mudhohi } from '../types/qurban';
import { motion, AnimatePresence } from 'motion/react';

interface AnimalManagerProps {
  animals: AnimalQurban[];
  mudhohis: Mudhohi[];
  currentOperator: Staff;
  onSaveAnimal: (data: AnimalQurban) => void;
}

export default function AnimalManager({
  animals,
  mudhohis,
  currentOperator,
  onSaveAnimal
}: AnimalManagerProps) {
  const [selectedAnimal, setSelectedAnimal] = useState<AnimalQurban | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isTimelineOpen, setIsTimelineOpen] = useState(false);
  const [timelineAnimal, setTimelineAnimal] = useState<AnimalQurban | null>(null);

  // Form states
  const [formCode, setFormCode] = useState('');
  const [formType, setFormType] = useState<AnimalType>('sapi');
  const [formWeight, setFormWeight] = useState<number>(350);
  const [formPrice, setFormPrice] = useState<number>(24500000);
  const [formNotes, setFormNotes] = useState('');
  const [formImgUrl, setFormImgUrl] = useState<string | null>(null);

  const handleOpenForm = (animal: AnimalQurban | null = null) => {
    if (animal) {
      setSelectedAnimal(animal);
      setFormCode(animal.code);
      setFormType(animal.type);
      setFormWeight(animal.weight);
      setFormPrice(animal.price);
      setFormNotes(animal.notes || '');
      setFormImgUrl(animal.imageUrl);
    } else {
      setSelectedAnimal(null);
      // Auto increment prefix code based on count
      const count = animals.filter(a => a.type === formType).length + 1;
      const codePrf = formType === 'sapi' ? 'SP-' : 'KB-';
      setFormCode(codePrf + String(count).padStart(2, '0'));
      setFormWeight(formType === 'sapi' ? 380 : 35);
      setFormPrice(formType === 'sapi' ? 24500000 : 3000000);
      setFormNotes('');
      setFormImgUrl(null);
    }
    setIsFormOpen(true);
  };

  const handleTypeChange = (type: AnimalType) => {
    setFormType(type);
    const count = animals.filter(a => a.type === type).length + 1;
    const codePrf = type === 'sapi' ? 'SP-' : 'KB-';
    setFormCode(codePrf + String(count).padStart(2, '0'));
    setFormWeight(type === 'sapi' ? 380 : 35);
    setFormPrice(type === 'sapi' ? 24500000 : 3000000);
  };

  const handleStatusChange = (animal: AnimalQurban, nextStatus: AnimalStatus) => {
    const updated: AnimalQurban = {
      ...animal,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
      updatedBy: currentOperator.name
    };
    onSaveAnimal(updated);
    if (timelineAnimal && timelineAnimal.id === animal.id) {
      setTimelineAnimal(updated);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCode.trim()) {
      alert("Kode hewan wajib diisi!");
      return;
    }

    const aData: AnimalQurban = {
      id: selectedAnimal ? selectedAnimal.id : 'ANM-' + Date.now().toString().slice(-4),
      code: formCode,
      type: formType,
      weight: Number(formWeight),
      price: Number(formPrice),
      mudhohiIds: selectedAnimal ? selectedAnimal.mudhohiIds : [],
      status: selectedAnimal ? selectedAnimal.status : 'menunggu',
      imageUrl: formImgUrl,
      notes: formNotes,
      updatedAt: new Date().toISOString(),
      updatedBy: currentOperator.name
    };

    onSaveAnimal(aData);
    setIsFormOpen(false);
  };

  const handleAttachPhotoMock = (animal: AnimalQurban) => {
    // Elegant system livestock photo mock picker
    const sapiSampleImages = [
      'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1546445317-29f4545e6d51?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1563514227346-60cb9a46324d?auto=format&fit=crop&q=80&w=400'
    ];
    const kambingSampleImages = [
      'https://images.unsplash.com/photo-1524024414300-1faab3658dc7?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1620023405786-89d020d90fb1?auto=format&fit=crop&q=80&w=400'
    ];

    const pickArr = animal.type === 'sapi' ? sapiSampleImages : kambingSampleImages;
    const randomPick = pickArr[Math.floor(Math.random() * pickArr.length)];

    const updated: AnimalQurban = {
      ...animal,
      imageUrl: randomPick,
      updatedAt: new Date().toISOString()
    };
    onSaveAnimal(updated);
    alert(`Sukses simulasi kamera! Foto dokumentasi berhasil diunggah untuk hewan ${animal.code}.`);
  };

  const getStatusColor = (status: AnimalStatus) => {
    switch (status) {
      case 'menunggu': return 'bg-zinc-100 text-zinc-650 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700';
      case 'disembelih': return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
      case 'dikuliti': return 'bg-orange-100 text-orange-850 border-orange-205 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800';
      case 'dipotong': return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800';
      case 'selesai_distribusi': return 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
    }
  };

  const getStatusBadgeLabel = (status: AnimalStatus) => {
    return status.replace('_', ' ').toUpperCase();
  };

  return (
    <div className="space-y-6">
      
      {/* Title & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-gray-100 dark:border-zinc-950 dark:bg-zinc-900 shadow-sm">
        <div>
          <h3 className="text-sm font-extrabold text-gray-900 dark:text-white flex items-center gap-1.5">
            Logistik & Grid Pemantauan Hewan Qurban
          </h3>
          <p className="text-[11px] text-gray-400">Total {animals.length} ekor hewan terdata. Lakukan update status secara bertahap saat pemrosesan berlangsung.</p>
        </div>
        <button
          onClick={() => handleOpenForm()}
          className="h-9 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold px-4 flex items-center gap-1.5 shadow-md transition cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Tambah Hewan Baru
        </button>
      </div>

      {/* Grid listing */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {animals.map((a) => {
          // Find matching mudhohi names
          const linkedMudhohis = mudhohis.filter(m => m.animalGroupId === a.code || a.mudhohiIds.includes(m.id));
          const maxCapacity = a.type === 'sapi' ? 7 : 1;

          return (
            <div 
              key={a.id}
              className="rounded-xl border border-gray-100 bg-white shadow-sm dark:border-zinc-900 dark:bg-zinc-900 overflow-hidden flex flex-col justify-between"
            >
              
              {/* Card Header & image */}
              <div className="relative h-44 w-full bg-zinc-100 dark:bg-zinc-950">
                {a.imageUrl ? (
                  <img 
                    src={a.imageUrl} 
                    alt={`Foto ${a.code}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 p-4">
                    <Camera className="h-8 w-8 mb-1 opacity-70" />
                    <p className="text-[10px] text-center">Belum ada foto dokumentasi realtime.</p>
                    <button
                      onClick={() => handleAttachPhotoMock(a)}
                      className="mt-2.5 px-3 py-1 bg-white border border-gray-200 hover:bg-gray-50 text-[10px] font-bold text-gray-700 rounded-lg dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 flex items-center gap-1 cursor-pointer"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      Simulasikan Foto
                    </button>
                  </div>
                )}

                {/* Badges Overlaid */}
                <div className="absolute top-3 inset-x-3 flex items-start justify-between">
                  {/* Code Tag */}
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-black shadow-md border ${
                    a.type === 'sapi' 
                      ? 'bg-emerald-600 text-white border-emerald-500' 
                      : 'bg-amber-500 text-white border-amber-400'
                  }`}>
                    {a.code}
                  </span>

                  {/* Status Indicator */}
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase border shadow ${getStatusColor(a.status)}`}>
                    {getStatusBadgeLabel(a.status)}
                  </span>
                </div>

                {/* Weight Stamp Bottom-right */}
                <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-sm px-2 py-1 rounded font-mono text-[9px] font-extrabold text-white">
                  Bobot: {a.weight} Kg
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                
                {/* Linked Mudhohis Slots */}
                <div>
                  <div className="flex items-center justify-between border-b pb-2 dark:border-zinc-800">
                    <span className="text-[9px] text-gray-450 uppercase font-bold tracking-widest flex items-center gap-1">
                      <Users className="h-3 w-3 text-emerald-600" />
                      Slot Mudhohi ({linkedMudhohis.length}/{maxCapacity})
                    </span>
                    <span className="text-[10px] font-bold text-gray-800 dark:text-gray-300">
                      Rp {a.price.toLocaleString()}
                    </span>
                  </div>

                  {/* Participants Names list */}
                  <div className="mt-2.5 space-y-1.5 min-h-[85px] max-h-[85px] overflow-y-auto">
                    {linkedMudhohis.length > 0 ? (
                      linkedMudhohis.map((m, id) => (
                        <div key={m.id} className="flex items-center justify-between text-[11px] bg-gray-50 border border-gray-50 p-1.5 rounded-lg dark:bg-zinc-950/20 dark:border-zinc-900">
                          <span className="font-extrabold truncate text-gray-850 dark:text-zinc-200">
                            {id + 1}. {m.name}
                          </span>
                          <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1 py-0.5 rounded dark:bg-emerald-950/50 dark:text-emerald-400">
                            KUP-{m.kuponCode.split('-').pop()}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4 text-[10px] text-gray-400 italic">
                        Belum ada peserta terhubung. Hubungkan mudhohi dengan grup '{a.code}' saat registrasi.
                      </div>
                    )}
                  </div>
                </div>

                {/* Trigger Status Progress actions */}
                <div className="mt-4 pt-3 border-t border-gray-50 dark:border-zinc-850">
                  <span className="text-[9px] text-gray-450 uppercase font-extrabold block mb-2">Majukan Progress Langkah:</span>
                  <div className="flex flex-wrap gap-1">
                    {(['menunggu', 'disembelih', 'dikuliti', 'dipotong', 'selesai_distribusi'] as AnimalStatus[]).map((st) => (
                      <button
                        key={st}
                        onClick={() => handleStatusChange(a, st)}
                        className={`px-2 py-1 text-[9px] font-bold rounded-lg cursor-pointer flex items-center transition ${
                          a.status === st 
                            ? 'bg-emerald-600 text-white border border-emerald-500 font-black shadow-md' 
                            : 'bg-gray-100 hover:bg-gray-200 border border-transparent dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700/80 text-gray-650'
                        }`}
                      >
                        {a.status === st && <Check className="h-3 w-3 mr-0.5 shrink-0" />}
                        {st === 'selesai_distribusi' ? 'Done' : st.charAt(0).toUpperCase() + st.slice(1, 4)}
                      </button>
                    ))}
                  </div>

                  <div className="mt-3.5 flex justify-between items-center text-[10px] text-gray-450">
                    <span className="truncate">Selesai: {new Date(a.updatedAt).toLocaleTimeString('id-ID')} WIB</span>
                    <button
                      onClick={() => {
                        setTimelineAnimal(a);
                        setIsTimelineOpen(true);
                      }}
                      className="text-emerald-600 font-extrabold hover:underline cursor-pointer"
                    >
                      Buka Timeline →
                    </button>
                  </div>
                </div>

              </div>

            </div>
          );
        })}
      </div>

      {/* CRUD Form overlay Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-zinc-900 border dark:border-zinc-800 text-gray-900 dark:text-white"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-zinc-850">
                <h3 className="text-sm font-extrabold flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-emerald-500" />
                  {selectedAnimal ? `Edit Hewan: ${selectedAnimal.code}` : 'Pencatatan Logistik Hewan Baru'}
                </h3>
                <button 
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-full p-1 hover:bg-gray-100 dark:hover:bg-zinc-800 cursor-pointer text-gray-400"
                >
                  ❌
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs font-semibold">
                
                {/* Type toggle selection */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">Status Klasifikasi</label>
                  <div className="flex bg-gray-100 p-1 rounded-lg dark:bg-zinc-950">
                    <button
                      type="button"
                      onClick={() => handleTypeChange('sapi')}
                      className={`flex-1 py-1.5 rounded text-center cursor-pointer transition ${
                        formType === 'sapi' 
                          ? 'bg-white shadow text-emerald-700 dark:bg-zinc-850 dark:text-emerald-450' 
                          : 'text-gray-400'
                      }`}
                    >
                      🐄 Sapi Kelompok
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTypeChange('kambing')}
                      className={`flex-1 py-1.5 rounded text-center cursor-pointer transition ${
                        formType === 'kambing' 
                          ? 'bg-white shadow text-amber-700 dark:bg-zinc-850 dark:text-amber-450' 
                          : 'text-gray-400'
                      }`}
                    >
                      🐐 Kambing Mandiri
                    </button>
                  </div>
                </div>

                {/* Sapi code identifier */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">Kode Identifikasi Hewan *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full border p-2.5 rounded-lg focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Bobot */}
                  <div className="space-y-1">
                    <label className="text-gray-450 text-[10px] uppercase">Bobot Aktual (Kg) *</label>
                    <input
                      type="number"
                      required
                      value={formWeight}
                      onChange={(e) => setFormWeight(Number(e.target.value))}
                      className="w-full border p-2.5 rounded-lg focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                    />
                  </div>

                  {/* Price */}
                  <div className="space-y-1">
                    <label className="text-gray-450 text-[10px] uppercase">Harga Beli Panitia (Rp) *</label>
                    <input
                      type="number"
                      required
                      value={formPrice}
                      onChange={(e) => setFormPrice(Number(e.target.value))}
                      className="w-full border p-2.5 rounded-lg focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                    />
                  </div>
                </div>

                {/* Annotation notes */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">Spesifikasi Ras / Ciri fisik</label>
                  <input
                    type="text"
                    placeholder="Contoh: Sapi Simmental coklat tua bertanduk"
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full border p-2.5 rounded-lg focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                  />
                </div>

                {/* Actions banner */}
                <div className="flex gap-2.5 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="flex-1 py-2 rounded-lg font-bold border hover:bg-gray-50 dark:border-zinc-805 dark:bg-zinc-950 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-lg font-bold text-white bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                  >
                    Simpan Hewan
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Realtime Progress Step Timeline Modal */}
      <AnimatePresence>
        {isTimelineOpen && timelineAnimal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border dark:border-zinc-805 dark:bg-zinc-900 text-gray-900 dark:text-white"
            >
              <div className="flex items-center justify-between border-b pb-3 dark:border-zinc-850">
                <div>
                  <h3 className="text-sm font-extrabold">Lintasan Kronologi Hewan: {timelineAnimal.code}</h3>
                  <p className="text-[10px] text-gray-450">Status saat ini: {timelineAnimal.status.toUpperCase()}</p>
                </div>
                <button 
                  onClick={() => setIsTimelineOpen(false)}
                  className="rounded-full p-1 hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-400 cursor-pointer"
                >
                  ❌
                </button>
              </div>

              {/* Timeline Steps layout */}
              <div className="mt-6 space-y-6 relative pl-5 text-xs font-semibold">
                
                {/* Vertical dash line */}
                <div className="absolute left-1.5 top-2.5 bottom-2.5 w-0.5 bg-gray-200 dark:bg-zinc-800" />

                {/* Step 1 */}
                <div className="relative">
                  <div className={`absolute -left-5 h-3.5 w-3.5 rounded-full border-2 ${
                    timelineAnimal.status !== 'menunggu' 
                      ? 'bg-emerald-600 border-white dark:border-zinc-900' 
                      : 'bg-zinc-300 border-white dark:border-zinc-900'
                  }`} />
                  <div>
                    <h4 className="font-extrabold text-gray-900 dark:text-zinc-200">1. Menunggu Eksekusi (Ready di Kandang)</h4>
                    <p className="text-[10px] text-gray-400 font-normal">Hewan dalam kondisi sehat Jasmani, Cukup umur, & siap disembelih.</p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="relative">
                  <div className={`absolute -left-5 h-3.5 w-3.5 rounded-full border-2 ${
                    ['disembelih', 'dikuliti', 'dipotong', 'selesai_distribusi'].includes(timelineAnimal.status)
                      ? 'bg-emerald-600 border-white dark:border-zinc-900' 
                      : 'bg-zinc-300 border-white dark:border-zinc-900'
                  }`} />
                  <div>
                    <h4 className="font-extrabold text-gray-900 dark:text-zinc-200">2. Proses Penyembelihan (Jagal Syar'i)</h4>
                    <p className="text-[10px] text-gray-400 font-normal">Disembelih menghadap kiblat melafalkan basmalah & takbir.</p>
                    {timelineAnimal.status === 'disembelih' && (
                      <span className="inline-block mt-1 bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded text-[8px] dark:bg-amber-950/40">Sedang Berlangsung</span>
                    )}
                  </div>
                </div>

                {/* Step 3 */}
                <div className="relative">
                  <div className={`absolute -left-5 h-3.5 w-3.5 rounded-full border-2 ${
                    ['dikuliti', 'dipotong', 'selesai_distribusi'].includes(timelineAnimal.status)
                      ? 'bg-emerald-600 border-white dark:border-zinc-900' 
                      : 'bg-zinc-300 border-white dark:border-zinc-900'
                  }`} />
                  <div>
                    <h4 className="font-extrabold text-gray-900 dark:text-zinc-200">3. Pengulitan & Pengeluaran Jeroan</h4>
                    <p className="text-[10px] text-gray-400 font-normal">Proses pemisahan kulit sapi/kambing secara higienis di gantungan khusus.</p>
                    {timelineAnimal.status === 'dikuliti' && (
                      <span className="inline-block mt-1 bg-orange-50 text-orange-850 px-1.5 py-0.5 rounded text-[8px] dark:bg-orange-950/40">Sedang Berlangsung</span>
                    )}
                  </div>
                </div>

                {/* Step 4 */}
                <div className="relative">
                  <div className={`absolute -left-5 h-3.5 w-3.5 rounded-full border-2 ${
                    ['dipotong', 'selesai_distribusi'].includes(timelineAnimal.status)
                      ? 'bg-emerald-600 border-white dark:border-zinc-900' 
                      : 'bg-zinc-300 border-white dark:border-zinc-900'
                  }`} />
                  <div>
                    <h4 className="font-extrabold text-gray-900 dark:text-zinc-200">4. Pencacahan & Pengantongan Daging (Portioning)</h4>
                    <p className="text-[10px] text-gray-400 font-normal">Cincang tulang padat, timbang daging steril 1.5 - 2 Kg per paket warga.</p>
                    {timelineAnimal.status === 'dipotong' && (
                      <span className="inline-block mt-1 bg-blue-50 text-blue-800 px-1.5 py-0.5 rounded text-[8px] dark:bg-blue-950/40">Sedang Berlangsung</span>
                    )}
                  </div>
                </div>

                {/* Step 5 */}
                <div className="relative">
                  <div className={`absolute -left-5 h-3.5 w-3.5 rounded-full border-2 ${
                    timelineAnimal.status === 'selesai_distribusi'
                      ? 'bg-emerald-600 border-white dark:border-zinc-900' 
                      : 'bg-zinc-300 border-white dark:border-zinc-900'
                  }`} />
                  <div>
                    <h4 className="font-extrabold text-gray-900 dark:text-zinc-200">5. Selesai Distribusi Tuntas</h4>
                    <p className="text-[10px] text-gray-400 font-normal">Seluruh paket daging lunas diserahkan ke mustahiq penerima tanpa desakan.</p>
                  </div>
                </div>

              </div>

              {/* Notice info banner */}
              <div className="mt-8 bg-emerald-50/20 rounded-xl p-3 border border-emerald-500/10 text-[10px] leading-relaxed text-gray-500 dark:text-zinc-400 flex items-start gap-1.5">
                <Info className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Sistem secara otomatis mengirimkan pesan konformasi WhatsApp via Api Gateway Fonnte kepada mudhohi terhubung ketika panitia mengubah progress tahapan pemotongan.
                </span>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

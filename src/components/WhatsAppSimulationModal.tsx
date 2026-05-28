/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MessageSquare, Calendar, Phone, CheckCheck, X, Compass, ExternalLink, Send } from 'lucide-react';
import { WhatsAppLog } from '../services/qurbanDb';
import { motion } from 'motion/react';

interface WhatsAppSimulationModalProps {
  logs: WhatsAppLog[];
  onClose: () => void;
  onSendCustomWa: (phone: string, name: string, msg: string) => void;
}

export default function WhatsAppSimulationModal({
  logs,
  onClose,
  onSendCustomWa
}: WhatsAppSimulationModalProps) {
  const [testName, setTestName] = useState('');
  const [testPhone, setTestPhone] = useState('');
  const [testMsg, setTestMsg] = useState('');

  const handleTestSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testPhone || !testMsg) {
      alert("Isikan nomor telepon penerima dan pesan!");
      return;
    }
    onSendCustomWa(testPhone, testName || 'Peserta', testMsg);
    setTestMsg('');
    alert("Simulasi WhatsApp Terkirim! Lihat riwayat di bawah.");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in text-xs font-semibold">
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl dark:bg-zinc-900 border dark:border-zinc-800 text-gray-900 dark:text-white overflow-hidden flex flex-col max-h-[85vh]"
      >
        {/* Modal Header */}
        <div className="bg-emerald-600 dark:bg-emerald-850 p-4 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="h-8 w-8 bg-white/20 rounded-lg flex items-center justify-center">
              <MessageSquare className="h-5 w-5 text-emerald-200" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm uppercase">Simulasi API Gateway WhatsApp Fonnte</h3>
              <p className="text-[10px] text-emerald-100 font-normal mt-0.5">Aktivitas Webhook & Blast Notifikasi otomatis Realtime</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="rounded-full bg-white/10 p-1.5 hover:bg-white/25 cursor-pointer text-white"
          >
            ✕
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Simulation Blast Tester */}
          <div className="p-4 bg-zinc-50 border rounded-xl dark:bg-zinc-950/40 dark:border-zinc-850">
            <h4 className="text-[11px] uppercase font-extrabold text-emerald-700 dark:text-emerald-400 mb-3 flex items-center gap-1.5">
              <Send className="h-3.5 w-3.5" />
              Kirim Pesan Tes Manual Blast
            </h4>
            
            <form onSubmit={handleTestSend} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="text-[9px] uppercase text-gray-400 block mb-1">Nama Kontak</label>
                <input 
                  type="text" 
                  placeholder="Contoh: Pak Haji Gozali"
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  className="w-full border p-2 text-xs focus:outline-none focus:border-emerald-500 rounded-lg dark:bg-zinc-900 dark:border-zinc-800"
                />
              </div>
              
              <div>
                <label className="text-[9px] uppercase text-gray-400 block mb-1">No WhatsApp (Tlp)</label>
                <input 
                  type="tel" 
                  required
                  placeholder="Contoh: 08123344"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  className="w-full border p-2 text-xs focus:outline-none focus:border-emerald-500 rounded-lg dark:bg-zinc-900 dark:border-zinc-800"
                />
              </div>

              <div>
                <button
                  type="submit"
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow"
                >
                  Blast Notif WA
                </button>
              </div>

              <div className="sm:col-span-3">
                <label className="text-[9px] uppercase text-gray-400 block mb-1">Isi Template Chat</label>
                <input 
                  type="text" 
                  required
                  placeholder="Ketik isi pesan di sini..."
                  value={testMsg}
                  onChange={(e) => setTestMsg(e.target.value)}
                  className="w-full border p-2 text-xs focus:outline-none focus:border-emerald-500 rounded-lg dark:bg-zinc-900 dark:border-zinc-800"
                />
              </div>
            </form>
          </div>

          {/* Outbox Logs ledger */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-450 uppercase tracking-widest">Daftar Outbox Log Blast ({logs.length} Notifikasi)</span>
              <span className="text-[9px] bg-emerald-50 border px-1.5 py-0.5 rounded text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800">
                Fonnte API: BINDED
              </span>
            </div>

            {/* List entries */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {logs.length > 0 ? (
                logs.map(log => (
                  <div 
                    key={log.id}
                    className="p-3 bg-zinc-50 border border-zinc-100 rounded-xl dark:bg-zinc-950 dark:border-zinc-850 text-xs flex flex-col md:flex-row justify-between gap-3 font-semibold"
                  >
                    <div className="flex items-start space-x-2.5">
                      <div className="h-6 w-6 mt-0.5 rounded-full bg-emerald-100 text-emerald-850 dark:bg-emerald-950 dark:text-emerald-400 shrink-0 flex items-center justify-center text-[10px]">
                        ✓
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <strong className="text-gray-900 dark:text-zinc-200">{log.recipientName}</strong>
                          <span className="text-gray-450 font-mono text-[10px] flex items-center gap-0.5">
                            <Phone className="h-3 w-3" />
                            {log.phone}
                          </span>
                        </div>
                        <p className="mt-1.5 text-zinc-650 dark:text-zinc-400 font-normal leading-relaxed text-[11px] bg-white border dark:bg-zinc-900 dark:border-zinc-800/60 p-2 rounded-lg italic">
                          "{log.message}"
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center md:flex-col justify-between md:justify-center md:items-end text-[9px] border-t md:border-none md:pt-0 pt-2 border-zinc-100 dark:border-zinc-850">
                      <span className="text-emerald-600 font-black flex items-center gap-0.5">
                        <CheckCheck className="h-4 w-4" />
                        TERKIRIM
                      </span>
                      <span className="text-gray-400 font-mono text-[8.5px] mt-1 flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(log.timestamp).toLocaleTimeString('id-ID')} WIB
                      </span>
                    </div>

                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-400 italic">
                  Belum ada log pesan didalam outbox simulasi. Notifikasi akan meluncur otomatis saat Anda meregistrasi mudhohi, mengubah status hewan, maupun memproses validasi kupon mustahiq!
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="bg-zinc-50 p-4 border-t border-zinc-150 dark:bg-zinc-950 dark:border-zinc-850 flex items-center justify-between text-[11px] text-zinc-500 font-normal">
          <span className="leading-relaxed flex items-center gap-1">
            <Compass className="h-4 w-4 text-emerald-600 shrink-0" />
            Integrasi aktif WhatsApp Gateway simulasi.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-zinc-800 text-white rounded font-bold hover:bg-zinc-700 cursor-pointer"
          >
            Selesai Tinjauan
          </button>
        </div>

      </motion.div>
    </div>
  );
}

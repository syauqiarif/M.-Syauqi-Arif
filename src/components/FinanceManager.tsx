/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  DollarSign, 
  Plus, 
  Minus, 
  TrendingUp, 
  TrendingDown, 
  Download, 
  Printer, 
  X, 
  HelpCircle, 
  PlusCircle, 
  BarChart2, 
  FileCheck2,
  Trash2,
  ListFilter
} from 'lucide-react';
import { FinanceTransaction, RABItem, Staff } from '../types/qurban';
import { motion, AnimatePresence } from 'motion/react';

interface FinanceManagerProps {
  transactions: FinanceTransaction[];
  rabList: RABItem[];
  currentOperator: Staff;
  onSaveTransaction: (data: FinanceTransaction) => void;
  onSaveRAB: (data: RABItem) => void;
  onDeleteRAB: (id: string) => void;
}

export default function FinanceManager({
  transactions,
  rabList,
  currentOperator,
  onSaveTransaction,
  onSaveRAB,
  onDeleteRAB
}: FinanceManagerProps) {
  const [activeSubTab, setActiveSubTab] = useState<'ledger' | 'rab'>('ledger');
  const [filterTxType, setFilterTxType] = useState<'all' | 'pemasukan' | 'pengeluaran'>('all');
  
  // Modal toggles
  const [isTxFormOpen, setIsTxFormOpen] = useState(false);
  const [isRabFormOpen, setIsRabFormOpen] = useState(false);
  
  // Transaction Form state
  const [txType, setTxType] = useState<'pemasukan' | 'pengeluaran'>('pemasukan');
  const [txCategory, setTxCategory] = useState('Pendaftaran Mudhohi');
  const [txAmount, setTxAmount] = useState<number>(3500000);
  const [txDesc, setTxDesc] = useState('');

  // RAB Form state
  const [rabItem, setRabItem] = useState('');
  const [rabCategory, setRabCategory] = useState<'hewan' | 'operasional' | 'konsumsi' | 'peralatan' | 'lainnya'>('operasional');
  const [rabEstimated, setRabEstimated] = useState<number>(500000);
  const [rabQuantity, setRabQuantity] = useState<number>(1);
  const [rabNotes, setRabNotes] = useState('');

  // Finance computation
  const totalInflow = transactions
    .filter(t => t.type === 'pemasukan')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalOutflow = transactions
    .filter(t => t.type === 'pengeluaran')
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalInflow - totalOutflow;

  // RAB computation
  const totalEstimatedBudget = rabList.reduce((sum, r) => sum + (r.estimatedCost * r.quantity), 0);
  const totalActualBudget = rabList.reduce((sum, r) => sum + r.actualCost, 0);

  // Categories suggestions based on financial accounts
  const incomeCategories = ['Pendaftaran Mudhohi', 'Sponsorship / Donatur', 'Kas Masjid', 'Infaq / Shodaqoh'];
  const outcomeCategories = ['Pembelian Hewan', 'Peralatan & Logistik', 'Konsumsi Panitia', 'Upah Jagal / Jagalan', 'Sewa Tenda & Sound', 'Kebersihan & Keamanan'];

  const filteredTx = transactions.filter(t => {
    if (filterTxType === 'all') return true;
    return t.type === filterTxType;
  });

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txCategory || txAmount <= 0 || !txDesc.trim()) {
      alert("Isikan data kas secara benar!");
      return;
    }

    const tData: FinanceTransaction = {
      id: 'TX-MAN-' + Date.now().toString().slice(-4),
      type: txType,
      category: txCategory,
      amount: Number(txAmount),
      date: new Date().toISOString().split('T')[0],
      description: txDesc,
      operator: currentOperator.name
    };

    onSaveTransaction(tData);
    setIsTxFormOpen(false);
    // Reset form states
    setTxAmount(100000);
    setTxDesc('');
  };

  const handleCreateRAB = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rabItem.trim()) {
      alert("Nama barang/ jasa di RAB wajib diisi!");
      return;
    }

    const rData: RABItem = {
      id: 'RAB-MAN-' + Date.now().toString().slice(-4),
      item: rabItem,
      category: rabCategory,
      estimatedCost: Number(rabEstimated),
      actualCost: 0, // initially untouched
      quantity: Number(rabQuantity),
      notes: rabNotes
    };

    onSaveRAB(rData);
    setIsRabFormOpen(false);

    // Reset Form
    setRabItem('');
    setRabEstimated(100000);
    setRabQuantity(1);
    setRabNotes('');
  };

  const handleExportCSV = () => {
    // Elegant client excel simulator
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Tipe,Kategori,Nominal,Tanggal,Deskripsi,Operator\n";
    transactions.forEach(t => {
      csvContent += `${t.id},${t.type},${t.category},${t.amount},${t.date},"${t.description}",${t.operator}\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Laporan_Keuangan_Qurban_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Ledger Accounting widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total Inflow */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-zinc-900 dark:bg-zinc-900 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold tracking-wider text-gray-400 dark:text-zinc-500 uppercase block">Total Pemasukan Kas</span>
            <h4 className="text-xl font-extrabold text-[#059669] mt-2 select-all">
              Rp {totalInflow.toLocaleString('id-ID')}
            </h4>
            <span className="text-[9px] text-gray-400 mt-1 block font-medium flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-emerald-500" />
              Iuran mudhohi lunas
            </span>
          </div>
          <div className="h-10 w-10 flex shrink-0 items-center justify-center bg-emerald-50 text-emerald-600 rounded-xl dark:bg-emerald-950/40">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

        {/* Total Outflow */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-zinc-900 dark:bg-zinc-900 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold tracking-wider text-gray-400 dark:text-zinc-500 uppercase block">Total Pengeluaran Kas</span>
            <h4 className="text-xl font-extrabold text-rose-600 mt-2 select-all">
              Rp {totalOutflow.toLocaleString('id-ID')}
            </h4>
            <span className="text-[9px] text-gray-400 mt-1 block font-medium flex items-center gap-1">
              <TrendingDown className="h-3 w-3 text-rose-500" />
              Pembelian ternak & operasional
            </span>
          </div>
          <div className="h-10 w-10 flex shrink-0 items-center justify-center bg-rose-50 text-rose-600 rounded-xl dark:bg-rose-950/40">
            <TrendingDown className="h-5 w-5" />
          </div>
        </div>

        {/* Total balance available */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-zinc-900 dark:bg-zinc-900 flex items-center justify-between col-span-1">
          <div>
            <span className="text-[10px] font-bold tracking-wider text-gray-400 dark:text-zinc-500 uppercase block">Sisa Saldo Kas Aktif</span>
            <h4 className="text-xl font-extrabold text-slate-800 dark:text-white mt-2 select-all">
              Rp {netBalance.toLocaleString('id-ID')}
            </h4>
            <span className="text-[9px] text-gray-400 mt-1 block font-medium flex items-center gap-1">
              <FileCheck2 className="h-3 w-3 text-amber-500" />
              Saldo siap didistribusikan
            </span>
          </div>
          <div className="h-10 w-10 flex shrink-0 items-center justify-center bg-zinc-100 text-zinc-700 rounded-xl dark:bg-zinc-800 dark:text-zinc-200">
            <DollarSign className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* Primary Sub-navigation Tabs */}
      <div className="flex border-b border-gray-200 dark:border-zinc-800 gap-6">
        <button
          onClick={() => setActiveSubTab('ledger')}
          className={`pb-3 text-sm font-extrabold tracking-tight cursor-pointer transition ${
            activeSubTab === 'ledger' 
              ? 'text-emerald-600 border-b-2 border-emerald-600 dark:text-emerald-400' 
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          Ledger Kas Keuangan
        </button>
        <button
          onClick={() => setActiveSubTab('rab')}
          className={`pb-3 text-sm font-extrabold tracking-tight cursor-pointer transition ${
            activeSubTab === 'rab' 
              ? 'text-emerald-600 border-b-2 border-emerald-600 dark:text-emerald-400' 
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          Rencana Anggaran Biaya (RAB)
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeSubTab === 'ledger' ? (
          /* Ledger Tab */
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            key="ledger-sub-tab"
            className="space-y-4"
          >
            {/* Filters bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-gray-100 dark:border-zinc-950 dark:bg-zinc-900 shadow-sm">
              <div className="flex items-center gap-2">
                <ListFilter className="h-4 w-4 text-gray-400" />
                <span className="text-[11px] font-bold text-gray-400 uppercase">Filter Tipe:</span>
                <div className="flex bg-gray-50 border p-1 rounded-lg dark:bg-zinc-950 dark:border-zinc-850">
                  <button
                    onClick={() => setFilterTxType('all')}
                    className={`px-3 py-1 text-[10px] font-extrabold rounded-md cursor-pointer transition ${
                      filterTxType === 'all' 
                        ? 'bg-white shadow text-gray-900 dark:bg-zinc-850 dark:text-white' 
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    Semua
                  </button>
                  <button
                    onClick={() => setFilterTxType('pemasukan')}
                    className={`px-3 py-1 text-[10px] font-extrabold rounded-md cursor-pointer transition ${
                      filterTxType === 'pemasukan' 
                        ? 'bg-white shadow text-[#059669] dark:bg-zinc-850 dark:text-emerald-400' 
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    Masuk
                  </button>
                  <button
                    onClick={() => setFilterTxType('pengeluaran')}
                    className={`px-3 py-1 text-[10px] font-extrabold rounded-md cursor-pointer transition ${
                      filterTxType === 'pengeluaran' 
                        ? 'bg-white shadow text-rose-600 dark:bg-zinc-850 dark:text-rose-400' 
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    Keluar
                  </button>
                </div>
              </div>

              {/* Utility buttons */}
              <div className="flex gap-2">
                <button
                  onClick={handleExportCSV}
                  className="h-9 border border-gray-200 bg-white hover:bg-gray-50 rounded-lg text-xs font-bold px-3.5 flex items-center gap-1.5 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 cursor-pointer"
                  title="Ekspor CSV Laporan Transparan"
                >
                  <Download className="h-4 w-4" />
                  Ekspor Excel Laporan
                </button>

                <button
                  onClick={() => setIsTxFormOpen(true)}
                  className="h-9 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold px-4 flex items-center gap-1.5 shadow transition cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Catat Kas Baru
                </button>
              </div>
            </div>

            {/* Table database of Ledger */}
            <div className="rounded-xl border border-gray-100 bg-white shadow-sm dark:border-zinc-900 dark:bg-zinc-900 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 dark:bg-zinc-950 dark:border-zinc-850 text-gray-500 font-extrabold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">Kode Ref / Tanggal</th>
                    <th className="py-3 px-4">Kategori Akun</th>
                    <th className="py-3 px-4">Rincian Deskripsi</th>
                    <th className="py-3 px-4">Operator</th>
                    <th className="py-3 px-4 text-right">Debit (Kas Masuk)</th>
                    <th className="py-3 px-4 text-right">Kredit (Kas Keluar)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 dark:divide-zinc-850 font-bold text-gray-950 dark:text-white">
                  {filteredTx.map(t => (
                    <tr key={t.id} className="hover:bg-gray-50/40 dark:hover:bg-zinc-950/20 transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-extrabold text-[11px] text-gray-400">{t.id}</p>
                        <p className="text-[10px] text-gray-400 font-medium">{t.date}</p>
                      </td>
                      <td className="py-3 px-4 text-gray-550 dark:text-zinc-350">
                        {t.category}
                      </td>
                      <td className="py-3 px-4 font-normal text-gray-600 dark:text-zinc-400">
                        {t.description}
                      </td>
                      <td className="py-3 px-4 text-gray-400 font-medium">
                        {t.operator}
                      </td>
                      <td className="py-3 px-4 text-right text-[#059669] font-extrabold">
                        {t.type === 'pemasukan' ? `Rp ${t.amount.toLocaleString()}` : '-'}
                      </td>
                      <td className="py-3 px-4 text-right text-rose-550 font-extrabold">
                        {t.type === 'pengeluaran' ? `Rp ${t.amount.toLocaleString()}` : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : (
          /* RAB Planning budget tab */
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            key="rab-sub-tab"
            className="space-y-4"
          >
            {/* Quick RAB Info bars */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-5 rounded-xl border border-gray-100 dark:border-zinc-950 dark:bg-zinc-900 shadow-sm">
              <div>
                <span className="text-[10px] font-bold text-gray-400 tracking-wider uppercase block">Realisasi Anggaran RAB</span>
                <span className="text-sm font-extrabold text-blue-600 block mt-1.5 flex items-center gap-1.5">
                  Realisasi: Rp {totalActualBudget.toLocaleString()} / Estimasi: Rp {totalEstimatedBudget.toLocaleString()}
                </span>
              </div>
              <button
                onClick={() => setIsRabFormOpen(true)}
                className="h-9 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold px-4 flex items-center gap-1.5 shadow transition cursor-pointer"
              >
                <PlusCircle className="h-4 w-4" />
                Tambah Anggaran RAB
              </button>
            </div>

            {/* RAB table list */}
            <div className="rounded-xl border border-gray-100 bg-white shadow-sm dark:border-zinc-900 dark:bg-zinc-900 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 dark:bg-zinc-950 dark:border-zinc-850 text-gray-500 font-extrabold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">Nama Rencana Kebutuhan</th>
                    <th className="py-3 px-4">Jenis Akun</th>
                    <th className="py-3 px-4 text-center">Volume qty</th>
                    <th className="py-3 px-4 text-right">Estimasi Satuan</th>
                    <th className="py-3 px-4 text-right">Total Estimasi</th>
                    <th className="py-3 px-4 text-right">Dana Realisasi</th>
                    <th className="py-3 px-4 text-center">Selisih</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 dark:divide-zinc-850 font-bold text-gray-950 dark:text-white">
                  {rabList.map(r => {
                    const estTotal = r.estimatedCost * r.quantity;
                    const diff = estTotal - r.actualCost;
                    return (
                      <tr key={r.id} className="hover:bg-gray-50/40 dark:hover:bg-zinc-950/20 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-extrabold">{r.item}</p>
                          <p className="text-[10px] text-gray-400 font-normal italic">{r.notes || 'Rencana panitia qurnan.'}</p>
                        </td>
                        <td className="py-3 px-4 uppercase text-[10px]">
                          <span className="bg-gray-100 px-1.5 py-0.5 rounded dark:bg-zinc-800 text-gray-450">{r.category}</span>
                        </td>
                        <td className="py-3 px-4 text-center">{r.quantity} Pcs</td>
                        <td className="py-3 px-4 text-right text-gray-450">Rp {r.estimatedCost.toLocaleString()}</td>
                        <td className="py-3 px-4 text-right text-gray-800 dark:text-zinc-250">Rp {estTotal.toLocaleString()}</td>
                        <td className="py-3 px-4 text-right text-rose-600">Rp {r.actualCost.toLocaleString()}</td>
                        <td className="py-3 px-4 text-center mb-1">
                          <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-extrabold ${diff >= 0 ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/20' : 'bg-rose-50 text-rose-800 dark:bg-rose-950/20'}`}>
                            {diff >= 0 ? `Sisa Rp ${diff.toLocaleString()}` : `Over Rp ${Math.abs(diff).toLocaleString()}`}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => {
                              if (confirm(`Hapus item RAB '${r.item}'?`)) {
                                onDeleteRAB(r.id);
                              }
                            }}
                            className="text-stone-300 hover:text-rose-600 transition p-1 hover:bg-stone-50 rounded cursor-pointer"
                          >
                            ❌
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Manual Cash Flow Modal Overlay */}
      <AnimatePresence>
        {isTxFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border dark:border-zinc-805 dark:bg-zinc-900 text-gray-900 dark:text-white"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-zinc-850">
                <h4 className="text-sm font-extrabold flex items-center gap-1">
                  Catat Transaksi Buku Kas Panitia
                </h4>
                <button 
                  onClick={() => setIsTxFormOpen(false)}
                  className="rounded-full text-gray-400 p-1 hover:bg-gray-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreateTransaction} className="mt-4 space-y-4 text-xs font-semibold">
                
                {/* Cash flow Type selector */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">Aliran Transaksi Kas *</label>
                  <div className="flex bg-gray-100 p-1 rounded-lg dark:bg-zinc-950">
                    <button
                      type="button"
                      onClick={() => {
                        setTxType('pemasukan');
                        setTxCategory(incomeCategories[0]);
                      }}
                      className={`flex-1 py-1.5 rounded text-center cursor-pointer transition font-bold ${
                        txType === 'pemasukan' 
                          ? 'bg-white shadow text-emerald-700 dark:bg-zinc-850 dark:text-emerald-450' 
                          : 'text-gray-400'
                      }`}
                    >
                      🟢 Iuran Masuk (Debit)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTxType('pengeluaran');
                        setTxCategory(outcomeCategories[0]);
                      }}
                      className={`flex-1 py-1.5 rounded text-center cursor-pointer transition font-bold ${
                        txType === 'pengeluaran' 
                          ? 'bg-white shadow text-rose-700 dark:bg-zinc-850 dark:text-rose-450' 
                          : 'text-gray-400'
                      }`}
                    >
                      🔴 Kas Keluar (Kredit)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Category Account option */}
                  <div className="space-y-1">
                    <label className="text-gray-450 text-[10px] uppercase">Pilih Akun Buku Besar *</label>
                    <select
                      value={txCategory}
                      onChange={(e) => setTxCategory(e.target.value)}
                      className="w-full h-[41px] border px-2 focus:outline-none focus:border-emerald-500 rounded-lg dark:bg-zinc-950 dark:border-zinc-800"
                    >
                      {txType === 'pemasukan' 
                        ? incomeCategories.map(c => <option key={c} value={c}>{c}</option>)
                        : outcomeCategories.map(c => <option key={c} value={c}>{c}</option>)
                      }
                    </select>
                  </div>

                  {/* Nominal Price input */}
                  <div className="space-y-1">
                    <label className="text-gray-450 text-[10px] uppercase">Nominal Dana (Rp) *</label>
                    <input
                      type="number"
                      required
                      value={txAmount}
                      onChange={(e) => setTxAmount(Number(e.target.value))}
                      className="w-full border p-2.5 rounded-lg focus:outline-none focus:border-emerald-500 dark:bg-zinc-950 dark:border-zinc-800"
                    />
                  </div>
                </div>

                {/* Deskripsi details */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">Deskripsi / Peruntukan Transaksi *</label>
                  <textarea
                    required
                    placeholder="Contoh: Belanja tali rafia pengikat daging qurban & pisau cincang..."
                    value={txDesc}
                    onChange={(e) => setTxDesc(e.target.value)}
                    className="w-full border p-2.5 rounded-lg focus:outline-none focus:border-emerald-500 dark:bg-zinc-950 dark:border-zinc-800 h-20 resize-none"
                  />
                </div>

                {/* Confirm buttons */}
                <div className="flex gap-2.5 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsTxFormOpen(false)}
                    className="flex-1 py-2.5 rounded-lg font-bold border hover:bg-gray-50 dark:border-zinc-805 dark:bg-zinc-950"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-lg font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md"
                  >
                    Verifikasi Kas
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* RAB Planning Form Modal */}
      <AnimatePresence>
        {isRabFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border dark:border-zinc-805 dark:bg-zinc-900 text-gray-900 dark:text-white"
            >
              <div className="flex items-center justify-between border-b pb-3 dark:border-zinc-850">
                <h4 className="text-sm font-extrabold flex items-center gap-1">
                  Tambah Kebutuhan Baru di RAB
                </h4>
                <button 
                  onClick={() => setIsRabFormOpen(false)}
                  className="rounded-full text-gray-400 p-1 hover:bg-gray-100 dark:hover:bg-zinc-805 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreateRAB} className="mt-4 space-y-4 text-xs font-semibold">
                
                {/* Item description */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">Item Kegiatan / Jasa Kebutuhan *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Terpal plastik tebal ukuran 4x6"
                    value={rabItem}
                    onChange={(e) => setRabItem(e.target.value)}
                    className="w-full border p-2.5 rounded-lg focus:outline-none focus:border-emerald-500 dark:bg-zinc-950"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* RAB Category */}
                  <div className="space-y-1">
                    <label className="text-gray-450 text-[10px] uppercase">Klasifikasi RAB Kategori</label>
                    <select
                      value={rabCategory}
                      onChange={(e) => setRabCategory(e.target.value as any)}
                      className="w-full h-10 border px-2 rounded-lg focus:outline-none dark:bg-zinc-950"
                    >
                      <option value="hewan">Hewan Qurban</option>
                      <option value="operasional">Operasional Kerja</option>
                      <option value="konsumsi">Konsumsi Konsumsi</option>
                      <option value="peralatan">Peralatan Logistik</option>
                      <option value="lainnya">Kebutuhan Lainnya</option>
                    </select>
                  </div>

                  {/* Quantity */}
                  <div className="space-y-1">
                    <label className="text-gray-450 text-[10px] uppercase">Volume Kuantitas *</label>
                    <input
                      type="number"
                      required
                      value={rabQuantity}
                      onChange={(e) => setRabQuantity(Number(e.target.value))}
                      className="w-full border p-2.5 rounded-lg focus:outline-none dark:bg-zinc-950"
                    />
                  </div>
                </div>

                {/* Estimate Satuan */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">Estimasi Harga Satuan *</label>
                  <input
                    type="number"
                    required
                    value={rabEstimated}
                    onChange={(e) => setRabEstimated(Number(e.target.value))}
                    className="w-full border p-2.5 rounded-lg focus:outline-none dark:bg-zinc-950"
                  />
                </div>

                {/* Additional brief notes */}
                <div className="space-y-1">
                  <label className="text-gray-450 text-[10px] uppercase">Catatan Pembantu</label>
                  <input
                    type="text"
                    placeholder="Contoh: Belanja di Toko Besi Lancar RT 03"
                    value={rabNotes}
                    onChange={(e) => setRabNotes(e.target.value)}
                    className="w-full border p-2.5 rounded-lg focus:outline-none dark:bg-zinc-950"
                  />
                </div>

                {/* RAB Buttons */}
                <div className="flex gap-2.5 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsRabFormOpen(false)}
                    className="flex-1 py-2.5 rounded-lg font-bold border hover:bg-gray-50 dark:border-zinc-805 dark:bg-zinc-950"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-lg font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md"
                  >
                    Masukkan RAB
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

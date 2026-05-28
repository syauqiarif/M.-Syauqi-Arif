/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Users, 
  TrendingUp, 
  Award, 
  Clock, 
  Weight, 
  Activity, 
  CheckCircle, 
  MapPin, 
  PlusCircle, 
  ArrowRight,
  Sparkles,
  Layers,
  ChevronRight
} from 'lucide-react';
import { QurbanStats, AnimalQurban, ActivityLog } from '../types/qurban';
import { motion } from 'motion/react';

interface DashboardProps {
  stats: QurbanStats;
  animals: AnimalQurban[];
  recentLogs: ActivityLog[];
  onNavigateTab: (tab: string) => void;
  staffName: string;
}

export default function Dashboard({
  stats,
  animals,
  recentLogs,
  onNavigateTab,
  staffName
}: DashboardProps) {
  // Stagger wrapper options
  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } }
  };

  const statusProgressValue = (status: string) => {
    switch (status) {
      case 'menunggu': return 10;
      case 'disembelih': return 35;
      case 'dikuliti': return 60;
      case 'dipotong': return 85;
      case 'selesai_distribusi': return 100;
      default: return 0;
    }
  };

  const statusColorClass = (status: string) => {
    switch (status) {
      case 'menunggu': return 'bg-zinc-100 text-zinc-500 border-zinc-200 dark:bg-zinc-800/60 dark:text-zinc-400 dark:border-zinc-700';
      case 'disembelih': return 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/25 dark:text-amber-400 dark:border-amber-900';
      case 'dikuliti': return 'bg-orange-50 text-orange-600 border-orange-200 dark:bg-orange-950/25 dark:text-orange-400 dark:border-orange-900';
      case 'dipotong': return 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/25 dark:text-blue-400 dark:border-blue-900';
      case 'selesai_distribusi': return 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/25 dark:text-emerald-400 dark:border-emerald-900';
      default: return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  // Simple stats calculation for progress bars
  const totalAnimalsCount = stats.totalSapi + stats.totalKambing;
  const processedAnimalsCount = animals.filter(a => a.status === 'selesai_distribusi').length;
  const executionPercentage = totalAnimalsCount > 0 ? Math.round((processedAnimalsCount / totalAnimalsCount) * 100) : 0;

  // Render responsive SVG graph of meat distribution
  // We mock standard RT data to draw elegant SVG bars
  const rtData = [
    { label: 'RT 01', kupon: 50, claimed: 42, color: '#059669' },
    { label: 'RT 02', kupon: 45, claimed: 30, color: '#10b981' },
    { label: 'RT 03', kupon: 40, claimed: 12, color: '#34d399' },
    { label: 'RT 04', kupon: 35, claimed: 5, color: '#6ee7b7' },
    { label: 'Luar Wilayah', kupon: 20, claimed: 18, color: '#fbbf24' }
  ];

  return (
    <motion.div 
      initial="hidden"
      animate="show"
      variants={containerVariants}
      className="space-y-6"
    >
      {/* Visual Header Welcome Card */}
      <motion.div 
        variants={itemVariants}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-900 px-6 py-8 text-white shadow-xl dark:from-emerald-900 dark:via-zinc-900 dark:to-emerald-950"
      >
        {/* Islamic Ornament Geometric Background SVG overlays */}
        <div className="absolute top-0 right-0 h-full w-1/3 opacity-15 pointer-events-none">
          <svg className="h-full w-full stroke-white" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0,50 L50,0 L100,50 L50,100 Z M50,0 L50,100 M0,50 L100,50" strokeWidth="0.5" fill="none" />
            <circle cx="50" cy="50" r="30" strokeWidth="0.5" fill="none" />
          </svg>
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-emerald-500/35 px-3 py-1 text-[11px] font-bold text-emerald-200 backdrop-blur-md border border-emerald-400/20">
              Assalamu'alaikum, {staffName}
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-sans">
              Hari Tasyrik & Idul Adha 1447 H
            </h2>
            <p className="mt-1 text-xs text-emerald-100 max-w-xl font-sans">
              Selamat datang di portal panitia qurban digital. Awasi proses penandaan mudhohi, pemotongan hewan, hingga tuntas antrean mustahiq scannable secara realtime dan higienis.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onNavigateTab('mudhohi')}
              className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-emerald-900 hover:bg-emerald-50 shadow-md transition cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              Daftar Mudhohi
            </button>
            <button
              onClick={() => onNavigateTab('mustahiq')}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white border border-emerald-500/35 hover:bg-emerald-500 shadow-md transition cursor-pointer"
            >
              Scan Kupon
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Grid of Main 4 Statistics */}
      <motion.div 
        variants={itemVariants}
        className="grid grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {/* Metric 1 */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-zinc-850 dark:bg-zinc-900 hover:shadow-md transition-all duration-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider dark:text-zinc-400">Total Sapi</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
              <span className="text-[10px] font-black font-sans shrink-0">SAPI</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-extrabold text-emerald-700 dark:text-emerald-400 tracking-tight">{stats.totalSapi}</span>
              <span className="text-xs text-slate-400 font-semibold uppercase">Ekor</span>
            </div>
            <p className="mt-2 text-[10px] text-slate-400 dark:text-zinc-500 flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-emerald-500" />
              Kelompok aktif bersamanaan
            </p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-zinc-850 dark:bg-zinc-900 hover:shadow-md transition-all duration-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider dark:text-zinc-400">Total Kambing</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
              <span className="text-[10px] font-black font-sans shrink-0">KMB</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-extrabold text-emerald-700 dark:text-emerald-400 tracking-tight">{stats.totalKambing}</span>
              <span className="text-xs text-slate-400 font-semibold uppercase">Ekor</span>
            </div>
            <p className="mt-2 text-[10px] text-slate-400 dark:text-zinc-500 flex items-center gap-1">
              <CheckCircle className="h-3 w-3 text-emerald-500" />
              Mudhohi perorangan mandiri
            </p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-zinc-850 dark:bg-zinc-900 hover:shadow-md transition-all duration-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider dark:text-zinc-400">Pendaftar Jiwa</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-extrabold text-emerald-700 dark:text-emerald-400 tracking-tight">{stats.totalMudhohi}</span>
              <span className="text-xs text-slate-400 font-semibold uppercase">Jiwa</span>
            </div>
            <p className="mt-2 text-[10px] text-slate-400 dark:text-zinc-500 flex items-center gap-1">
              <Award className="h-3 w-3 text-indigo-500" />
              Sertifikat terbit otomatis
            </p>
          </div>
        </div>

        {/* Metric 4 - Dynamic Highlight Card in Amber matching look from design mockup */}
        <div className="relative overflow-hidden rounded-2xl border border-amber-500 bg-gradient-to-br from-amber-500 to-orange-650 p-6 shadow-md text-white flex flex-col justify-between transition-transform hover:scale-[1.01]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-100 uppercase tracking-wider">Sisa Daging Ready</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20 select-none">
              <Weight className="h-4 w-4 text-white" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{stats.meatStockKg}</span>
              <span className="text-xs text-amber-100 font-semibold uppercase">Kg</span>
            </div>
            <p className="mt-2 text-[10px] text-amber-50 flex items-center gap-1 font-medium select-none">
              <Clock className="h-3 w-3 text-white animate-pulse shrink-0" />
              Penyusutan cacah & kantong terawasi
            </p>
          </div>
        </div>
      </motion.div>

      {/* Monitoring Realtime Penyembelihan & Distribusi */}
      <motion.div 
        variants={itemVariants}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        
        {/* Core tracking and timeline of animal execution */}
        <div className="lg:col-span-2 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-zinc-900 dark:bg-zinc-900 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-zinc-800">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                  <Activity className="h-4 w-4 text-emerald-500" />
                  Alur Kritis Penyembelihan ({animals.length} Hewan)
                </h3>
                <p className="text-[11px] text-gray-400">Lacak kepantasan status hewan secara terstruktur realtime.</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{executionPercentage}% Selesai</span>
                <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-gray-100 dark:bg-zinc-800">
                  <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${executionPercentage}%` }} />
                </div>
              </div>
            </div>

            {/* List of Animals with Active Progress Gauge */}
            <div className="mt-4 space-y-4">
              {animals.map((anm) => (
                <div 
                  key={anm.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border border-gray-50 bg-gray-50/40 dark:border-zinc-800/40 dark:bg-zinc-950/40 hover:border-emerald-500/20 transition-colors"
                >
                  <div className="flex items-center space-x-3 mb-2.5 sm:mb-0">
                    <div className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl font-bold border ${
                      anm.type === 'sapi' 
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800' 
                        : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800'
                    }`}>
                      <span className="text-[9px] uppercase leading-none">{anm.type}</span>
                      <span className="text-xs mt-0.5">{anm.code}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-gray-900 dark:text-white">Bobot {anm.weight} Kg</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase border ${statusColorClass(anm.status)}`}>
                          {anm.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400 mt-0.5 line-clamp-1 italic">"{anm.notes || 'Siap dikelola panitia.'}"</p>
                    </div>
                  </div>

                  {/* Horizontal visual progress bars */}
                  <div className="w-full sm:w-48 ml-auto">
                    <div className="flex justify-between text-[8px] text-gray-400 mb-1 font-semibold uppercase">
                      <span>Tunggu</span>
                      <span>Sembelih</span>
                      <span>Potong</span>
                      <span>Distribusi</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-gray-200 dark:bg-zinc-850 overflow-hidden relative">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          anm.status === 'selesai_distribusi' 
                            ? 'bg-emerald-600' 
                            : anm.status === 'menunggu' 
                              ? 'bg-zinc-400 animate-pulse' 
                              : 'bg-gradient-to-r from-amber-500 to-emerald-500 bg-emerald-600'
                        }`} 
                        style={{ width: `${statusProgressValue(anm.status)}%` }} 
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('hewan')}
            className="mt-4 flex w-full items-center justify-center gap-1 rounded-lg border border-gray-100 bg-gray-50 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 cursor-pointer"
          >
            Sunting & Perbarui Hewan Qurban
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Mustahiq Distribution Quick Overview & Balance wheel */}
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-zinc-900 dark:bg-zinc-900 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <Layers className="h-4 w-4 text-emerald-500" />
              Sistem Kupon Warga Realtime
            </h3>
            <p className="text-[10px] text-gray-400">Total kupon warga mustahiq terdaftar di RT/RW.</p>

            {/* Simulated Pie chart / SVG Gauge for coupon release */}
            <div className="relative my-6 flex items-center justify-center">
              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                {/* Background track circle */}
                <circle cx="50" cy="50" r="40" stroke="#f4f4f5" strokeWidth="12" fill="transparent" className="dark:stroke-zinc-800" />
                {/* Active claimed slice */}
                {stats.totalMustahiq > 0 && (
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="40" 
                    stroke="#10b981" 
                    strokeWidth="12" 
                    fill="transparent" 
                    strokeDasharray={`${2.51 * (stats.kuponTakenCount / stats.totalMustahiq) * 100} 251`}
                    className="transition-all duration-1000 ease-out"
                  />
                )}
              </svg>
              <div className="absolute text-center">
                <p className="text-2xl font-extrabold text-gray-950 dark:text-white">
                  {stats.kuponTakenCount}
                </p>
                <p className="text-[8px] font-bold text-gray-400 uppercase tracking-wider">Kupon diambil</p>
              </div>
            </div>

            {/* Underly Stats Details */}
            <div className="grid grid-cols-2 gap-3 border-t border-gray-100 pt-4 dark:border-zinc-800">
              <div className="text-center border-r border-gray-100 dark:border-zinc-800 p-1">
                <span className="text-[10px] text-gray-400 font-bold block">Tersisa Belum</span>
                <span className="text-base font-extrabold text-orange-600 block">{stats.kuponPendingCount} <span className="text-[10px] font-medium text-gray-400">Kupon</span></span>
              </div>
              <div className="text-center p-1">
                <span className="text-[10px] text-gray-400 font-bold block">Tingkat Penyerapan</span>
                <span className="text-base font-extrabold text-emerald-600 block">
                  {stats.totalMustahiq > 0 ? Math.round((stats.kuponTakenCount / stats.totalMustahiq) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('mustahiq')}
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-md transition cursor-pointer"
          >
            <MapPin className="h-4 w-4" />
            Pos Distribusi & Validasi SCAN
          </button>
        </div>
      </motion.div>

      {/* Distribution Graph RT/RW & Audit Logs Kepanitiaan */}
      <motion.div 
        variants={itemVariants}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        
        {/* Custom SVG Graphical Charting for meat allocation strictly conforming to craftsmanship */}
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-zinc-900 dark:bg-zinc-900 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-zinc-800">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900 dark:text-white">Alokasi Penyaluran per RT/RW</h3>
                <p className="text-[10px] text-gray-400">Komparasi jumlah kupon terbit vs kupon yang berhasil tervalidasi.</p>
              </div>
              <div className="flex items-center space-x-3 text-[10px]">
                <div className="flex items-center space-x-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  <span className="text-gray-450 font-medium">Terambil</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="h-2 w-2 rounded-full bg-gray-200 dark:bg-zinc-700" />
                  <span className="text-gray-450 font-medium">Sisa Kupon</span>
                </div>
              </div>
            </div>

            {/* Graphical Representation */}
            <div className="mt-6 space-y-4">
              {rtData.map((item, id) => {
                const percentClaimed = Math.round((item.claimed / item.kupon) * 100);
                return (
                  <div key={id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-gray-800 dark:text-zinc-300">{item.label}</span>
                      <span className="font-mono text-[10px] text-gray-450">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">{item.claimed}</span> / {item.kupon} Pcs ({percentClaimed}%)
                      </span>
                    </div>
                    
                    {/* Visual Bar representing real precision design */}
                    <div className="h-4 w-full rounded-md bg-gray-100 dark:bg-zinc-800 overflow-hidden flex relative">
                      <div 
                        className="h-full rounded-l-md transition-all duration-1000" 
                        style={{ 
                          width: `${percentClaimed}%`, 
                          backgroundColor: item.color 
                        }} 
                      />
                      <div className="absolute inset-0 flex items-center justify-between px-2 text-[9px] font-bold text-white mix-blend-difference pointer-events-none">
                        <span>{percentClaimed}%</span>
                        <span>{item.kupon - item.claimed} Sisa</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 text-[10px] text-gray-400 leading-relaxed italic bg-emerald-50/20 dark:bg-zinc-950/20 p-2.5 rounded-lg border border-emerald-500/10">
            * Distribusi lancar terkontrol. Kupon warga dibagi ke dalam 3 sesi waktu (Pagi, Siang, Sore) guna menghambat terjadinya antrean panjang berdesakan.
          </div>
        </div>

        {/* Realtime Panitia Activity Audit Trail Logs */}
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-zinc-900 dark:bg-zinc-900 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-zinc-800">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900 dark:text-white">Audit Log Panitia (Live Updates)</h3>
                <p className="text-[10px] text-gray-400">Catatan kronologi autentik aktivitas kepanitiaan qurban.</p>
              </div>
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[9px] font-bold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-400 border border-indigo-200/20">
                Anti-Repudiasi
              </span>
            </div>

            {/* Activity Stream */}
            <div className="mt-4 space-y-3.5 max-h-[290px] overflow-y-auto pr-1">
              {recentLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="flex items-start space-x-3 text-xs">
                  <div className="mt-0.5 shrink-0 flex h-6 w-6 items-center justify-center rounded-md bg-gray-50 dark:bg-zinc-850 text-gray-500 text-[10px] font-bold">
                    📌
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-gray-900 dark:text-zinc-200">{log.action}</span>
                      <span className="text-[9px] font-mono text-gray-400 py-1">
                        {new Date(log.timestamp).toLocaleTimeString('id-ID')}
                      </span>
                    </div>
                    <p className="text-gray-500 dark:text-zinc-400 text-[11px] mt-0.5">{log.details}</p>
                    <div className="mt-0.5 flex items-center space-x-1.5 text-[9px] text-gray-400">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{log.operatorName}</span>
                      <span>•</span>
                      <span className="uppercase font-medium tracking-wider text-[8px] px-1 bg-gray-100 dark:bg-zinc-800 rounded">
                        {log.role}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('logs')}
            className="mt-4 flex w-full items-center justify-center gap-1 rounded-lg border border-gray-100 bg-gray-50 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 cursor-pointer"
          >
            Lihat Seluruh Log Jejak Audit
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

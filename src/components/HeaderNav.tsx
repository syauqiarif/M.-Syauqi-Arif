/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Moon, 
  Sun, 
  Volume2, 
  VolumeX, 
  Database, 
  HelpCircle, 
  UserCheck, 
  Bell, 
  CheckCircle, 
  MessageSquare,
  Compass
} from 'lucide-react';
import { Staff } from '../types/qurban';

interface HeaderNavProps {
  currentTab: string;
  currentStaff: Staff;
  allStaff: Staff[];
  onStaffChange: (staff: Staff) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onResetDatabase: () => void;
  waLogsCount: number;
  onOpenWaLogs: () => void;
}

export default function HeaderNav({
  currentTab,
  currentStaff,
  allStaff,
  onStaffChange,
  darkMode,
  onToggleDarkMode,
  onResetDatabase,
  waLogsCount,
  onOpenWaLogs
}: HeaderNavProps) {
  const [showBellMenu, setShowBellMenu] = useState(false);

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-150/85 text-purple-800 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800';
      case 'ketua':
        return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800';
      case 'bendahara':
        return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800';
      case 'distribusi':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800';
      case 'dokumentasi':
        return 'bg-pink-100 text-pink-800 border-pink-200 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-800';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white/95 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/95 transition-colors duration-200 px-2">
      <div className="mx-auto flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand Logo & Name (Shown on mobile, hidden on desktop when sidebar handles it) */}
        <div className="flex items-center space-x-3 md:hidden">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 shadow-md shadow-emerald-600/20 text-white dark:bg-emerald-500">
            <Compass className="h-6 w-6 animate-spin-slow text-amber-300" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-950 dark:text-white flex items-center gap-1 font-sans">
              Qurban<span className="text-emerald-600 dark:text-emerald-400 font-extrabold">Digital</span>
            </h1>
            <p className="text-[9px] leading-3 text-gray-400 dark:text-zinc-500 font-sans">Realtime v2026</p>
          </div>
        </div>

        {/* Dynamic header details for Bento SaaS style on Desktop */}
        <div className="hidden md:flex flex-col">
          <h2 className="text-xl font-bold text-slate-800 dark:text-zinc-100 tracking-tight leading-tight select-none">
            {currentTab === 'dashboard' && 'Ringkasan Operasional'}
            {currentTab === 'mudhohi' && 'Manajemen Data Mudhohi'}
            {currentTab === 'animals' && 'Manajemen Hewan Qurban'}
            {currentTab === 'mustahiq' && 'Sistem Kupon & Penerima Daging'}
            {currentTab === 'finance' && 'Dashboard Akuntansi & Anggaran'}
            {currentTab === 'panitia' && 'Portal Warga, Jagal, & Staff Panitia'}
            {currentTab === 'logs' && 'Jejak Audit & Logger Aktivitas Realtime'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
            {currentTab === 'dashboard' && 'Status penyerapan qurban & monitoring progress kritis'}
            {currentTab === 'mudhohi' && 'Pendaftaran mudhohi perorangan, sapi kelompok, & kuitansi digital'}
            {currentTab === 'animals' && 'Rekaman kondisi fisik, status sembelih, kulit, cacah, & penugasan tim jagal'}
            {currentTab === 'mustahiq' && 'Antrean berjadwal sesi waktu demi melerai kepadatan massal'}
            {currentTab === 'finance' && 'Pos anggaran belanja operasional MAS & kas penerimaan mudhohi'}
            {currentTab === 'panitia' && 'Daftar penitia aktif & database kepala keluarga penerima mustahiq'}
            {currentTab === 'logs' && 'Kronologi aktivitas operator dengan pengamanan audit ketat'}
          </p>
        </div>

        {/* Right Interactions */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          
          {/* Quick WA Logs simulation trigger */}
          <button 
            onClick={onOpenWaLogs}
            className="relative flex h-9 items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer"
            id="wa-logs-btn"
            title="Log Simulasi WhatsApp Notification"
          >
            <MessageSquare className="mr-1.5 h-4 w-4 text-emerald-500 dark:text-emerald-400" />
            <span className="hidden md:inline">Notif WA</span>
            {waLogsCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[9px] font-bold text-white animate-bounce">
                {waLogsCount}
              </span>
            )}
          </button>

          {/* Quick Database Reset */}
          <button
            onClick={() => {
              if (window.confirm("Apakah anda yakin ingin mereset seluruh database qurban kembali ke contoh awal? Semua modifikasi baru akan hilang.")) {
                onResetDatabase();
              }
            }}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/80 cursor-pointer"
            title="Reset Database ke Sample Data"
          >
            <Database className="h-4 w-4" />
          </button>

          {/* Dark Mode Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/80 cursor-pointer"
            title="Ganti Tema"
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Live Notification Indicator */}
          <div className="relative">
            <button
              onClick={() => setShowBellMenu(!showBellMenu)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/80 cursor-pointer"
              title="Notifikasi Sistem"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-zinc-900" />
            </button>
            
            {showBellMenu && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-gray-200 bg-white p-4 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 z-50 animate-fade-in text-gray-900 dark:text-white">
                <div className="mb-2 flex items-center justify-between border-b pb-2 dark:border-zinc-800">
                  <h4 className="text-xs font-bold text-gray-900 dark:text-white">Live Updates</h4>
                  <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400">Realtime Sync</span>
                </div>
                <div className="space-y-3 pt-1 text-[11px] text-gray-600 dark:text-zinc-400">
                  <div className="flex items-start space-x-2">
                    <span className="mt-0.5 flex h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <div>
                      <p className="font-semibold text-gray-800 dark:text-zinc-200">Sapi SP-01 telah selesai disembelih!</p>
                      <span className="text-[9px] text-gray-400">Baru saja • Jagal Utama</span>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="mt-0.5 flex h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <div>
                      <p className="font-semibold text-gray-800 dark:text-zinc-200">Kupon Warga KUP-W-103 menunggu antrean Sesi B</p>
                      <span className="text-[9px] text-gray-400">12 menit lalu • Sistem Sesi</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Multi-Role Access Selector (Indispensable simulation workflow!) */}
          <div className="flex items-center space-x-1.5 pl-2 border-l border-gray-200 dark:border-zinc-800">
            <span className="hidden lg:inline text-[11px] font-medium text-gray-400 dark:text-zinc-500">Petugas:</span>
            <div className="relative">
              <select
                value={currentStaff.id}
                onChange={(e) => {
                  const s = allStaff.find(st => st.id === e.target.value);
                  if (s) onStaffChange(s);
                }}
                className={`h-9 rounded-lg border px-2.5 text-[11px] font-bold tracking-tight shadow-sm cursor-pointer focus:border-emerald-500 focus:outline-none dark:bg-zinc-900 ${getRoleBadgeColor(currentStaff.role)}`}
              >
                {allStaff.map((staff) => (
                  <option key={staff.id} value={staff.id} className="bg-white text-gray-900 dark:bg-zinc-900 dark:text-white font-sans">
                    {staff.name} ({staff.role.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>
            
            {/* Direct Indicator Badge */}
            <div className="hidden md:flex flex-col items-start px-1.5">
              <span className="text-[10px] font-bold text-gray-800 dark:text-zinc-200 leading-3">{currentStaff.name}</span>
              <span className="text-[8px] font-medium text-gray-400 tracking-wider uppercase">{currentStaff.role}</span>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
}

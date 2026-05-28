/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, ShieldAlert, BadgeCheck, FileText, Calendar, Filter, Activity } from 'lucide-react';
import { ActivityLog } from '../types/qurban';
import { motion } from 'motion/react';

interface ActivityLogsProps {
  logs: ActivityLog[];
}

export default function ActivityLogs({ logs }: ActivityLogsProps) {
  const [query, setQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');

  const filteredLogs = logs.filter(l => {
    const matchSearch = l.action.toLowerCase().includes(query.toLowerCase()) || 
                        l.details.toLowerCase().includes(query.toLowerCase()) ||
                        l.operatorName.toLowerCase().includes(query.toLowerCase());
    const matchRole = filterRole === 'all' || l.role === filterRole;

    return matchSearch && matchRole;
  });

  return (
    <div className="bg-white border rounded-xl p-6 dark:border-zinc-805 dark:bg-zinc-900 shadow-sm space-y-6 text-xs text-gray-900 dark:text-white">
      
      {/* Description header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b pb-4 dark:border-zinc-850">
        <div>
          <h3 className="text-sm font-extrabold flex items-center gap-1.5 text-[#065f46] dark:text-emerald-450 uppercase">
            <Activity className="h-4 w-4 text-emerald-600 shrink-0" />
            Jejak Audit Kepanitiaan (Audit Trail Logs)
          </h3>
          <p className="text-[10px] text-gray-400 mt-1 font-normal">
            Catatan kronologis non-repudiasi yang mencatatkan setiap penambahan pendaftar, modifikasi anggaran kas, dan mutasi status hewan qurban secara lengkap demi keterbukaan publik.
          </p>
        </div>
        <div className="flex bg-amber-50/20 text-amber-800 text-[10px] font-bold px-2 rounded border border-amber-500/10 dark:text-amber-450 shrink-0 items-center gap-1">
          <ShieldAlert className="h-3.5 w-3.5" />
          Kepatuhan Integritas Data Aktif
        </div>
      </div>

      {/* Query Search panel */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex-1 w-full relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Filter kata kunci aksi, rincian, atau pelaku..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 dark:bg-zinc-950 dark:border-zinc-80)0"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto font-semibold">
          <Filter className="h-4 w-4 text-gray-400" />
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="h-9 border border-gray-200 rounded-lg text-[11px] px-2.5 font-bold dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
          >
            <option value="all">Semua Pembuat Aksi</option>
            <option value="admin">Admin</option>
            <option value="ketua">Ketua</option>
            <option value="bendahara">Bendahara</option>
            <option value="distribusi">Distribusi</option>
            <option value="dokumentasi">Dokumentasi</option>
          </select>
        </div>
      </div>

      {/* Logs layout flow */}
      <div className="space-y-3.5 max-h-[50vh] overflow-y-auto pr-1">
        {filteredLogs.length > 0 ? (
          filteredLogs.map(l => (
            <div 
              key={l.id}
              className="p-3.5 border border-gray-50 rounded-lg hover:border-emerald-500/20 bg-gray-50/20 hover:bg-white transition dark:border-zinc-850 dark:bg-zinc-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-semibold"
            >
              <div className="flex items-start space-x-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded bg-stone-100 text-stone-600 dark:bg-zinc-850 text-xs">
                  📝
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-[#065f46] dark:text-emerald-400 text-xs">{l.action}</span>
                    <span className="text-[9px] font-mono bg-zinc-100 px-1.5 py-0.2 rounded text-zinc-500 dark:bg-zinc-800 uppercase tracking-widest">{l.id}</span>
                  </div>
                  <p className="text-gray-600 dark:text-zinc-400 text-[11.5px] mt-1 pr-3 leading-relaxed">{l.details}</p>
                </div>
              </div>

              {/* Actor stamp and Timestamp */}
              <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 border-gray-150 pt-2 sm:pt-0 dark:border-zinc-800 text-[10px]">
                <div className="flex items-center space-x-1 sm:space-x-1.5 mb-1">
                  <span className="font-extrabold text-gray-800 dark:text-zinc-200">{l.operatorName}</span>
                  <span className="text-[9px] uppercase bg-emerald-50 px-1 border rounded text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800">
                    {l.role}
                  </span>
                </div>
                <span className="text-[9px] font-mono text-gray-400 flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {new Date(l.timestamp).toLocaleString('id-ID')} WIB
                </span>
              </div>

            </div>
          ))
        ) : (
          <div className="py-12 text-center text-gray-400 italic">
            Belum ada log catatan aktivitas yang mencocoki penyaringan di atas.
          </div>
        )}
      </div>

    </div>
  );
}

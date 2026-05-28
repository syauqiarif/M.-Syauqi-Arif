/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  HeartHandshake, 
  Sparkles, 
  UserCheck, 
  Coins, 
  Users, 
  Activity,
  MessageSquare
} from 'lucide-react';

// Components
import HeaderNav from './components/HeaderNav';
import Dashboard from './components/Dashboard';
import MudhohiManager from './components/MudhohiManager';
import AnimalManager from './components/AnimalManager';
import MustahiqManager from './components/MustahiqManager';
import FinanceManager from './components/FinanceManager';
import WargaPanitiaManager from './components/WargaPanitiaManager';
import ActivityLogs from './components/ActivityLogs';
import WhatsAppSimulationModal from './components/WhatsAppSimulationModal';

// Firebase core integration
import { db } from './services/firebase';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';

// Database service & types
import { qurbanDb } from './services/qurbanDb';
import { Staff, Mudhohi, AnimalQurban, Mustahiq, FinanceTransaction, RABItem, ActivityLog } from './types/qurban';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Prime data check
  useEffect(() => {
    qurbanDb.bootstrapIfEmpty();
  }, []);

  // System general States
  const [staffs, setStaffs] = useState<Staff[]>(() => qurbanDb.getStaff());
  const [currentStaff, setCurrentStaff] = useState<Staff>(() => {
    const list = qurbanDb.getStaff();
    return list[0] || { id: 'STF-1', name: 'Syauqi', role: 'admin', phone: '081234567890', idCardNumber: 'PAN-2026-001' };
  });

  const [animals, setAnimals] = useState<AnimalQurban[]>(() => qurbanDb.getAnimals());
  const [mudhohis, setMudhohis] = useState<Mudhohi[]>(() => qurbanDb.getMudhohi());
  const [mustahiqs, setMustahiqs] = useState<Mustahiq[]>(() => qurbanDb.getMustahiq());
  const [transactions, setTransactions] = useState<FinanceTransaction[]>(() => qurbanDb.getFinanceTransactions());
  const [rabs, setRabs] = useState<RABItem[]>(() => qurbanDb.getRAB());
  const [logs, setLogs] = useState(() => qurbanDb.getLogs());
  const [waLogs, setWaLogs] = useState(() => qurbanDb.getWhatsAppLogs());

  // Set up real-time Firestore listeners to keep UI synchronized in real-time across tabs/browsers!
  useEffect(() => {
    const unsubStaff = onSnapshot(collection(db, 'staff'), (snapshot) => {
      const data: Staff[] = [];
      let needsFirestoreUpdate = false;
      snapshot.forEach(docSnap => {
        const docData = docSnap.data() as Staff;
        if (docData.id === 'STF-1' && docData.name === 'Ahmad Fauzi') {
          docData.name = 'Syauqi';
          needsFirestoreUpdate = true;
        }
        data.push(docData);
      });
      if (data.length > 0) {
        setStaffs(data);
        if (needsFirestoreUpdate) {
          updateDoc(doc(db, 'staff', 'STF-1'), { name: 'Syauqi' })
            .catch(e => console.warn("Quiet update of staff in Firestore failed:", e));
        }
      }
    }, (err) => {
      console.warn("Firestore listener error for 'staff':", err);
    });

    const unsubAnimals = onSnapshot(collection(db, 'animals'), (snapshot) => {
      const data: AnimalQurban[] = [];
      snapshot.forEach(docSnap => data.push(docSnap.data() as AnimalQurban));
      if (data.length > 0) {
        setAnimals(data);
      }
    }, (err) => {
      console.warn("Firestore listener error for 'animals':", err);
    });

    const unsubMudhohi = onSnapshot(collection(db, 'mudhohi'), (snapshot) => {
      const data: Mudhohi[] = [];
      snapshot.forEach(docSnap => data.push(docSnap.data() as Mudhohi));
      if (data.length > 0) {
        setMudhohis(data);
      }
    }, (err) => {
      console.warn("Firestore listener error for 'mudhohi':", err);
    });

    const unsubMustahiq = onSnapshot(collection(db, 'mustahiq'), (snapshot) => {
      const data: Mustahiq[] = [];
      snapshot.forEach(docSnap => data.push(docSnap.data() as Mustahiq));
      if (data.length > 0) {
        setMustahiqs(data);
      }
    }, (err) => {
      console.warn("Firestore listener error for 'mustahiq':", err);
    });

    const unsubFinance = onSnapshot(collection(db, 'finance'), (snapshot) => {
      const data: FinanceTransaction[] = [];
      snapshot.forEach(docSnap => data.push(docSnap.data() as FinanceTransaction));
      if (data.length > 0) {
        setTransactions(data);
      }
    }, (err) => {
      console.warn("Firestore listener error for 'finance':", err);
    });

    const unsubRab = onSnapshot(collection(db, 'rab'), (snapshot) => {
      const data: RABItem[] = [];
      snapshot.forEach(docSnap => data.push(docSnap.data() as RABItem));
      if (data.length > 0) {
        setRabs(data);
      }
    }, (err) => {
      console.warn("Firestore listener error for 'rab':", err);
    });

    const unsubLogs = onSnapshot(collection(db, 'logs'), (snapshot) => {
      const data: any[] = [];
      snapshot.forEach(docSnap => data.push(docSnap.data() as ActivityLog));
      if (data.length > 0) {
        const sorted = data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setLogs(sorted);
      }
    }, (err) => {
      console.warn("Firestore listener error for 'logs':", err);
    });

    return () => {
      unsubStaff();
      unsubAnimals();
      unsubMudhohi();
      unsubMustahiq();
      unsubFinance();
      unsubRab();
      unsubLogs();
    };
  }, []);

  // Sync current selection helper
  useEffect(() => {
    if (staffs.length > 0 && !staffs.some(s => s.id === currentStaff.id)) {
      const match = staffs.find(s => s.id === currentStaff.id);
      if (!match) {
        setCurrentStaff(staffs[0]);
      }
    }
  }, [staffs, currentStaff]);

  // Dark mode & Tab states
  const [darkMode, setDarkMode] = useState(false);
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'mudhohi' | 'animals' | 'mustahiq' | 'finance' | 'panitia' | 'logs'>('dashboard');
  const [isWaLogsOpen, setIsWaLogsOpen] = useState(false);

  // Sync state trigger helper
  const syncAndRefresh = () => {
    setAnimals(qurbanDb.getAnimals());
    setMudhohis(qurbanDb.getMudhohi());
    setMustahiqs(qurbanDb.getMustahiq());
    setTransactions(qurbanDb.getFinanceTransactions());
    setRabs(qurbanDb.getRAB());
    setStaffs(qurbanDb.getStaff());
    setLogs(qurbanDb.getLogs());
    setWaLogs(qurbanDb.getWhatsAppLogs());
  };

  // Mutator actions
  const handleSaveMudhohi = (data: Mudhohi) => {
    qurbanDb.saveMudhohi(data, currentStaff);
    syncAndRefresh();
  };

  const handleDeleteMudhohi = (id: string) => {
    qurbanDb.deleteMudhohi(id, currentStaff);
    syncAndRefresh();
  };

  const handleSaveAnimal = (data: AnimalQurban) => {
    qurbanDb.saveAnimal(data, currentStaff);
    syncAndRefresh();
  };

  const handleSaveMustahiq = (data: Mustahiq) => {
    qurbanDb.saveMustahiq(data, currentStaff);
    syncAndRefresh();
  };

  const handleDeleteMustahiq = (id: string) => {
    qurbanDb.deleteMustahiq(id, currentStaff);
    syncAndRefresh();
  };

  const handleClaimVoucher = (kuponCode: string) => {
    const res = qurbanDb.claimMeatVoucher(kuponCode, currentStaff);
    syncAndRefresh();
    return res;
  };

  const handleSaveTransaction = (data: FinanceTransaction) => {
    qurbanDb.saveFinanceTransaction(data, currentStaff);
    syncAndRefresh();
  };

  const handleSaveRAB = (data: RABItem) => {
    qurbanDb.saveRAB(data, currentStaff);
    syncAndRefresh();
  };

  const handleDeleteRAB = (id: string) => {
    qurbanDb.deleteRAB(id, currentStaff);
    syncAndRefresh();
  };

  const handleSaveStaff = (data: Staff) => {
    qurbanDb.saveStaff(data, currentStaff);
    syncAndRefresh();
  };

  const handleImportResidents = (residents: Omit<Mustahiq, 'id' | 'kuponCode' | 'status' | 'takenAt'>[]) => {
    // Convert array and save one-by-one to db securely
    residents.forEach(res => {
      const data: Mustahiq = {
        id: 'MST-IMP-' + Math.floor(1000 + Math.random() * 9000),
        name: res.name,
        phone: res.phone,
        address: res.address,
        rt: res.rt,
        rw: res.rw,
        sessionSlot: res.sessionSlot,
        kuponCode: 'KUP-W-' + Math.floor(100 + Math.random() * 900),
        status: 'belum_diambil',
        takenAt: null
      };
      qurbanDb.saveMustahiq(data, currentStaff);
    });
    syncAndRefresh();
  };

  const handleResetDatabase = () => {
    localStorage.clear();
    qurbanDb.bootstrapIfEmpty();
    syncAndRefresh();
    alert("Database telah dikembalikan sepenuhnya ke data contoh bawaan.");
  };

  const handleSendCustomWhatsApp = (phone: string, name: string, msg: string) => {
    qurbanDb.simulateWhatsApp(phone, name, msg);
    syncAndRefresh();
  };

  // Toggle Theme Class mapping
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Tab definitions
  const menus = [
    { id: 'dashboard', label: 'Ringkasan', icon: LayoutDashboard },
    { id: 'mudhohi', label: 'Mudhohi', icon: HeartHandshake },
    { id: 'animals', label: 'Ternak', icon: Sparkles },
    { id: 'mustahiq', label: 'Kupon Warga', icon: UserCheck },
    { id: 'finance', label: 'Keuangan', icon: Coins },
    { id: 'panitia', label: 'Warga / Staff', icon: Users },
    { id: 'logs', label: 'Audit Trail', icon: Activity },
  ] as const;

  return (
    <div className="flex min-h-screen bg-slate-50 text-gray-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100 font-sans">
      
      {/* Desktop Sidebar Navigation (Bento Grid Theme layout pattern) */}
      <aside className="hidden md:flex w-64 bg-emerald-950 text-white flex-col shrink-0 border-r border-emerald-900/60 shadow-xl z-20">
        <div className="p-6 flex items-center gap-3 border-b border-emerald-900/65 shrink-0 select-none">
          <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center font-bold text-slate-900 shadow-md select-none">
            QD
          </div>
          <div>
            <h1 className="text-sm font-extrabold leading-tight text-white tracking-tight">QurbanDigital</h1>
            <span className="text-[9px] text-emerald-400 font-bold tracking-widest uppercase block mt-0.5">Pro Dashboard</span>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {menus.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id as any)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all border text-left cursor-pointer ${
                  isActive
                    ? 'bg-emerald-800/40 text-amber-400 border-emerald-700/50 font-semibold'
                    : 'bg-transparent text-emerald-300 opacity-80 border-transparent hover:bg-emerald-900/40 hover:opacity-100'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-emerald-300'}`} />
                <span className="text-xs font-semibold">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-5 border-t border-emerald-900/60 bg-emerald-950/25 flex items-center gap-3 shrink-0 select-none">
          <div className="w-9 h-9 rounded-full bg-emerald-800 text-amber-300 border border-emerald-700 font-bold text-xs flex items-center justify-center shrink-0 uppercase shadow-inner">
            {currentStaff.name.slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-100 truncate leading-tight">{currentStaff.name}</p>
            <p className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold truncate leading-none mt-1">{currentStaff.role}</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden min-h-screen">
        {/* Primary Sticky Header Navigation */}
        <HeaderNav
          currentTab={currentTab}
          currentStaff={currentStaff}
          allStaff={staffs}
          onStaffChange={setCurrentStaff}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
          onResetDatabase={handleResetDatabase}
          waLogsCount={waLogs.length}
          onOpenWaLogs={() => setIsWaLogsOpen(true)}
        />

        {/* Modern Floating Dashboard Sub-navigation Tabs (Mobile Only) */}
        <div className="md:hidden border-b border-gray-200 bg-white shadow-sm dark:border-zinc-900 dark:bg-zinc-950/80 transition-colors">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <nav className="flex space-x-1 sm:space-x-4 overflow-x-auto h-12 items-end pr-3" aria-label="Tabs">
              {menus.map((tab) => {
                const Icon = tab.icon;
                const isActive = currentTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setCurrentTab(tab.id as any)}
                    className={`flex items-center space-x-1 px-3.5 pb-2.5 text-xs font-bold tracking-tight border-b-2 hover:text-[#059669] shrink-0 cursor-pointer transition ${
                      isActive 
                        ? 'border-emerald-600 text-[#059669] font-black dark:text-emerald-450 dark:border-emerald-500' 
                        : 'border-transparent text-gray-400 hover:border-gray-200'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? 'text-[#059669] dark:text-emerald-405' : 'text-gray-400'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Main Content viewport container */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          <div className="transition-all duration-200">
            {currentTab === 'dashboard' && (
              <Dashboard 
                stats={qurbanDb.getStats()} 
                animals={animals} 
                recentLogs={logs.slice(0, 5)}
                onNavigateTab={(tab: any) => setCurrentTab(tab)}
                staffName={currentStaff.name}
              />
            )}

            {currentTab === 'mudhohi' && (
              <MudhohiManager
                mudhohiList={mudhohis}
                currentOperator={currentStaff}
                onSaveMudhohi={handleSaveMudhohi}
                onDeleteMudhohi={handleDeleteMudhohi}
              />
            )}

            {currentTab === 'animals' && (
              <AnimalManager
                animals={animals}
                mudhohis={mudhohis}
                currentOperator={currentStaff}
                onSaveAnimal={handleSaveAnimal}
              />
            )}

            {currentTab === 'mustahiq' && (
              <MustahiqManager
                mustahiqList={mustahiqs}
                currentOperator={currentStaff}
                onSaveMustahiq={handleSaveMustahiq}
                onDeleteMustahiq={handleDeleteMustahiq}
                onClaimVoucher={handleClaimVoucher}
              />
            )}

            {currentTab === 'finance' && (
              <FinanceManager
                transactions={transactions}
                rabList={rabs}
                currentOperator={currentStaff}
                onSaveTransaction={handleSaveTransaction}
                onSaveRAB={handleSaveRAB}
                onDeleteRAB={handleDeleteRAB}
              />
            )}

            {currentTab === 'panitia' && (
              <WargaPanitiaManager
                staffList={staffs}
                currentOperator={currentStaff}
                onSaveStaff={handleSaveStaff}
                onImportResidents={handleImportResidents}
              />
            )}

            {currentTab === 'logs' && (
              <ActivityLogs 
                logs={logs} 
              />
            )}
          </div>
        </AnimatePresence>
      </main>

      {/* Outbox simulation panel (Fonnte logger viewport overlay) */}
      <AnimatePresence>
        {isWaLogsOpen && (
          <WhatsAppSimulationModal
            logs={waLogs}
            onClose={() => setIsWaLogsOpen(false)}
            onSendCustomWa={handleSendCustomWhatsApp}
          />
        )}
      </AnimatePresence>

      </div>
    </div>
  );
}

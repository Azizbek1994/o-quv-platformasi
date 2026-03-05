
import React, { useState, useEffect, useMemo } from 'react';
// ... boshqa importlar (agar mavjud bo'lsa)

interface Application {
  id: number;
  name: string;
  phone: string;
  courseType: 'Onlayn' | 'Oflayn';
  date: string;
}

const AdminApplicationsPanel: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [filterType, setFilterType] = useState<string>('Barcha kurslar');
  const [loading, setLoading] = useState<boolean>(true);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/api/applications?type=${filterType}`);
      if (!response.ok) throw new Error('Ma\'lumotlarni yuklashda xatolik');
      const data = await response.json();
      setApplications(data);
    } catch (error) {
      console.error(error);
      alert('Arizalarni yuklashda xato yuz berdi.');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchApplications();
  }, [filterType]);

  return (
    <div>
      <h1>Kurs yozuvlari</h1>
      <label htmlFor="filterType">Kurs turini tanlang:</label>
      <select 
        id="filterType"
        value={filterType} 
        onChange={(e) => setFilterType(e.target.value)}
        style={{ marginLeft: '10px', padding: '8px' }}
      >
        <option value="Barcha kurslar">Barcha kurslar</option>
        <option value="Onlayn">Onlayn</option>
        <option value="Oflayn">Oflayn</option>
      </select>

      {loading ? (
        <p>Arizalar yuklanmoqda...</p>
      ) : (
        <table style={{ marginTop: '20px', borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #ddd' }}>
              <th style={{ padding: '10px', textAlign: 'left' }}>ID</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Ismi</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Telefon</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Turi</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Sana</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app.id} style={{ borderBottom: '1px solid #ddd' }}>
                <td style={{ padding: '10px' }}>{app.id}</td>
                <td style={{ padding: '10px' }}>{app.name}</td>
                <td style={{ padding: '10px' }}>{app.phone}</td>
                <td style={{ padding: '10px' }}>{app.courseType}</td>
                <td style={{ padding: '10px' }}>{new Date(app.date).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};


import { 
  Users, 
  LayoutDashboard, 
  BookOpen, 
  ShieldCheck, 
  Bell, 
  LogOut, 
  Search, 
  Menu, 
  X, 
  ChevronRight,
  Plus,
  Trash2,
  Edit,
  AlertCircle,
  Key
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { INITIAL_USERS, INITIAL_COURSES, INITIAL_ENROLLMENTS } from './constants';
import { User, Enrollment, Course, SubscriptionStatus } from './types';

// Helper for date calculations
const isExpiringSoon = (dateStr: string) => {
  const expiryDate = new Date(dateStr);
  const today = new Date();
  const diffTime = expiryDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays <= 3 && diffDays >= 0;
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'enrollments' | 'security'>('dashboard');
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [enrollments, setEnrollments] = useState<Enrollment[]>(INITIAL_ENROLLMENTS);
  const [courses] = useState<Course[]>(INITIAL_COURSES);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [show2FA, setShow2FA] = useState(false);
  const [showNotification, setShowNotification] = useState(false);

  // Auth Simulation
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setShow2FA(true);
  };

  const handleVerify2FA = () => {
    setIsAuthenticated(true);
    setShow2FA(false);
    // Show automated alert if any subscription is expiring in 3 days
    const expiring = users.filter(u => u.subscription && isExpiringSoon(u.subscription.endDate));
    if (expiring.length > 0) {
      setTimeout(() => setShowNotification(true), 1500);
    }
  };

  // Dashboard Stats
  const stats = useMemo(() => {
    const online = enrollments.filter(e => e.courseType === 'ONLINE').length;
    const offline = enrollments.filter(e => e.courseType === 'OFFLINE').length;
    return [
      { name: 'Onlayn', value: online, color: '#6366f1' },
      { name: 'Oflayn', value: offline, color: '#f59e0b' }
    ];
  }, [enrollments]);

  // Filtering Users
  const filteredUsers = users.filter(u => 
    u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filtering Enrollments
  const filteredEnrollments = enrollments.filter(e => 
    e.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.courseTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const deleteUser = (id: string) => {
    if (confirm('Foydalanuvchini o\'chirmoqchimisiz?')) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
          <div className="flex justify-center mb-6">
            <div className="p-3 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200">
              <ShieldCheck size={40} className="text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">EduAdmin Tizimi</h1>
          <p className="text-center text-slate-500 mb-8">Boshqaruv paneliga kirish uchun ma'lumotlarni kiriting</p>
          
          {!show2FA ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Login</label>
                <input 
                  type="text" 
                  defaultValue="admin_azizbek"
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  placeholder="Loginni kiriting"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Parol</label>
                <input 
                  type="password" 
                  defaultValue="password123"
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  placeholder="Parolni kiriting"
                />
              </div>
              <button className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">
                Tizimga kirish
              </button>
            </form>
          ) : (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="text-center space-y-2">
                <div className="inline-flex items-center justify-center p-3 bg-amber-50 text-amber-600 rounded-full mb-2">
                  <Key size={24} />
                </div>
                <h2 className="text-lg font-semibold text-slate-800">2-Faktorli Autentifikatsiya</h2>
                <p className="text-sm text-slate-500">Ilovangizdagi 6 xonali kodni kiriting</p>
              </div>
              <div className="flex justify-center gap-2">
                {[1,2,3,4,5,6].map(i => (
                  <input key={i} type="text" maxLength={1} className="w-10 h-12 text-center text-xl font-bold border border-slate-200 rounded-lg focus:border-indigo-500 outline-none" defaultValue={i === 1 ? '5' : ''} />
                ))}
              </div>
              <button 
                onClick={handleVerify2FA}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
              >
                Tasdiqlash
              </button>
              <button onClick={() => setShow2FA(false)} className="w-full text-slate-500 text-sm hover:underline">Orqaga qaytish</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-slate-200 transition-all duration-300 flex flex-col z-50`}>
        <div className="p-6 flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg shrink-0">
            <BookOpen size={24} className="text-white" />
          </div>
          {isSidebarOpen && <span className="text-xl font-bold text-slate-800 tracking-tight">EduAdmin</span>}
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          <SidebarItem 
            icon={<LayoutDashboard size={20} />} 
            label="Boshqaruv paneli" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
            collapsed={!isSidebarOpen}
          />
          <SidebarItem 
            icon={<Users size={20} />} 
            label="Foydalanuvchilar" 
            active={activeTab === 'users'} 
            onClick={() => setActiveTab('users')} 
            collapsed={!isSidebarOpen}
          />
          <SidebarItem 
            icon={<BookOpen size={20} />} 
            label="Kurs yozuvlari" 
            active={activeTab === 'enrollments'} 
            onClick={() => setActiveTab('enrollments')} 
            collapsed={!isSidebarOpen}
          />
          <SidebarItem 
            icon={<ShieldCheck size={20} />} 
            label="Xavfsizlik" 
            active={activeTab === 'security'} 
            onClick={() => setActiveTab('security')} 
            collapsed={!isSidebarOpen}
          />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={() => setIsAuthenticated(false)}
            className="flex items-center gap-3 w-full px-4 py-3 text-slate-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-colors"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="font-medium">Chiqish</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-40">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500">
              <Menu size={20} />
            </button>
            <div className="relative group">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Qidirish..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-100 border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-200 rounded-full pl-10 pr-4 py-2 text-sm outline-none w-64 transition-all"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <button onClick={() => setShowNotification(!showNotification)} className="p-2 hover:bg-slate-100 rounded-full text-slate-500 relative">
                <Bell size={20} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
              </button>
              {showNotification && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-100 z-[60] p-4">
                  <div className="flex items-center justify-between mb-4 border-b pb-2">
                    <h3 className="font-bold text-slate-800">Bildirishnomalar</h3>
                    <button onClick={() => setShowNotification(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
                  </div>
                  <div className="space-y-3">
                    {users.filter(u => u.subscription && isExpiringSoon(u.subscription.endDate)).map(u => (
                      <div key={u.id} className="p-3 bg-amber-50 rounded-lg border border-amber-100 flex gap-3">
                        <AlertCircle className="text-amber-500 shrink-0" size={18} />
                        <div>
                          <p className="text-xs font-semibold text-amber-800 uppercase tracking-wider">Obuna Muddati</p>
                          <p className="text-sm text-slate-700"><b>{u.fullName}</b>ning obuna muddati 3 kun ichida tugaydi.</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-800 leading-tight">Azizbek Fayziyev</p>
                <p className="text-xs text-indigo-500 font-medium uppercase tracking-tighter">Super Admin</p>
              </div>
              <img src="https://picsum.photos/40/40?seed=1" alt="Avatar" className="w-10 h-10 rounded-full border-2 border-indigo-100 p-0.5" />
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-slate-800">Xush kelibsiz, Azizbek!</h1>
                  <p className="text-slate-500">Bugungi tizim holati va statistikalar.</p>
                </div>
                <div className="flex gap-2">
                  <div className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    Tizim Onlayn
                  </div>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard title="Jami Foydalanuvchilar" value={users.length} trend="+12%" icon={<Users size={20} />} color="indigo" />
                <StatsCard title="Faol Obunalar" value={users.filter(u => u.subscription?.status === SubscriptionStatus.ACTIVE).length} trend="+5%" icon={<ShieldCheck size={20} />} color="emerald" />
                <StatsCard title="Kurs Yozuvlari" value={enrollments.length} trend="+18%" icon={<BookOpen size={20} />} color="amber" />
                <StatsCard title="Tugash arafasida" value={users.filter(u => u.subscription && isExpiringSoon(u.subscription.endDate)).length} trend="Alert" icon={<AlertCircle size={20} />} color="rose" />
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-800 mb-6">Ro'yxatdan o'tish dinamikasi</h3>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'Dush', val: 12 }, { name: 'Sesh', val: 19 }, { name: 'Chor', val: 15 }, 
                        { name: 'Pay', val: 22 }, { name: 'Jum', val: 30 }, { name: 'Shan', val: 25 }, { name: 'Yak', val: 10 }
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                        <Bar dataKey="val" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-800 mb-6">Kurslar Bo'yicha</h3>
                  <div className="h-60 flex flex-col items-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={stats} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                          {stats.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-4 flex gap-6">
                      {stats.map(s => (
                        <div key={s.name} className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{backgroundColor: s.color}}></div>
                          <span className="text-xs font-medium text-slate-600">{s.name}: {s.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Expiring Table (Auto Notice Feature) */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">Obunasi tugash arafasidagilar</h3>
                    <p className="text-sm text-slate-500">Keyingi 3 kun ichida obuna muddati yakunlanuvchi foydalanuvchilar.</p>
                  </div>
                  <div className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-xs font-bold uppercase">Avtomatik Ogohlantirish</div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase">
                      <tr>
                        <th className="px-6 py-4">Foydalanuvchi</th>
                        <th className="px-6 py-4">Plan</th>
                        <th className="px-6 py-4">Tugash Sanasi</th>
                        <th className="px-6 py-4">Holat</th>
                        <th className="px-6 py-4 text-right">Amal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.filter(u => u.subscription && isExpiringSoon(u.subscription.endDate)).map(u => (
                        <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-xs">{u.fullName.charAt(0)}</div>
                              <div>
                                <p className="text-sm font-semibold text-slate-800">{u.fullName}</p>
                                <p className="text-xs text-slate-400">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600 font-medium">{u.subscription?.planName}</td>
                          <td className="px-6 py-4 text-sm font-mono text-rose-500 font-bold">{u.subscription?.endDate}</td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
                              <div className="w-1 h-1 rounded-full bg-amber-600 animate-ping"></div>
                              3 kun qoldi
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button className="text-indigo-600 hover:text-indigo-800 text-sm font-bold">Aloqaga chiqish</button>
                          </td>
                        </tr>
                      ))}
                      {users.filter(u => u.subscription && isExpiringSoon(u.subscription.endDate)).length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-6 py-10 text-center text-slate-400 italic">Hozircha yaqin orada tugovchi obunalar yo'q.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="space-y-6 animate-in slide-in-from-right-10 duration-500">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-slate-800">Foydalanuvchilar Boshqaruvi</h1>
                  <p className="text-slate-500">Hisob qaydnomalarini yaratish, tahrirlash va obuna holatini boshqarish.</p>
                </div>
                <button className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
                  <Plus size={18} />
                  Yangi Foydalanuvchi
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase">
                      <tr>
                        <th className="px-6 py-4">Ism-Sharif</th>
                        <th className="px-6 py-4">Kontakt</th>
                        <th className="px-6 py-4">Obuna</th>
                        <th className="px-6 py-4">2FA Holati</th>
                        <th className="px-6 py-4 text-right">Amallar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.map(u => (
                        <tr key={u.id} className="hover:bg-slate-50 group transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <img src={`https://picsum.photos/32/32?seed=${u.id}`} className="w-8 h-8 rounded-full" alt="" />
                              <span className="font-semibold text-slate-800">{u.fullName}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm">
                              <p className="text-slate-600">{u.email}</p>
                              <p className="text-slate-400 text-xs">{u.phone}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            {u.subscription ? (
                              <div className="text-xs">
                                <p className="font-bold text-slate-700">{u.subscription.planName}</p>
                                <p className="text-slate-400">{u.subscription.endDate} gacha</p>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-300 italic">Obuna yo'q</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            {u.twoFactorEnabled ? (
                              <span className="bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 w-fit">
                                <ShieldCheck size={12} /> Faol
                              </span>
                            ) : (
                              <span className="bg-slate-100 text-slate-400 px-2.5 py-1 rounded-full text-xs font-bold w-fit block">O'chirilgan</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"><Edit size={16} /></button>
                              <button onClick={() => deleteUser(u.id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"><Trash2 size={16} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'enrollments' && (
            <div className="space-y-6 animate-in slide-in-from-right-10 duration-500">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-slate-800">Kurs Yozuvlari</h1>
                  <p className="text-slate-500">Onlayn va oflayn kurslarga yozilgan o'quvchilar ro'yxati.</p>
                </div>
                <div className="flex gap-2">
                  <select className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-100 transition-all">
                    <option>Barcha kurslar</option>
                    <option>Onlayn</option>
                    <option>Oflayn</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {courses.map(course => (
                  <div key={course.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-200 transition-all cursor-pointer group">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-2 rounded-lg ${course.type === 'ONLINE' ? 'bg-indigo-50 text-indigo-600' : 'bg-amber-50 text-amber-600'}`}>
                        {course.type === 'ONLINE' ? <LayoutDashboard size={20} /> : <Users size={20} />}
                      </div>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{course.type}</span>
                    </div>
                    <h3 className="font-bold text-slate-800 mb-1 group-hover:text-indigo-600 transition-colors">{course.title}</h3>
                    <p className="text-xs text-slate-500 mb-4">{course.instructor}</p>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <span className="text-sm font-bold text-slate-700">{course.price.toLocaleString()} so'm</span>
                      <div className="flex items-center gap-1 text-xs text-indigo-500 font-bold">
                        {enrollments.filter(e => e.courseId === course.id).length} o'quvchi
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                  <h3 className="font-bold text-slate-800">So'nggi Yozilishlar</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase">
                      <tr>
                        <th className="px-6 py-4">O'quvchi</th>
                        <th className="px-6 py-4">Kurs Nomi</th>
                        <th className="px-6 py-4">Turi</th>
                        <th className="px-6 py-4">Sana</th>
                        <th className="px-6 py-4 text-right">Amal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredEnrollments.map(e => (
                        <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-800">{e.userName}</div>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">{e.courseTitle}</td>
                          <td className="px-6 py-4">
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-md border ${e.courseType === 'ONLINE' ? 'border-indigo-100 text-indigo-600 bg-indigo-50' : 'border-amber-100 text-amber-600 bg-amber-50'}`}>
                              {e.courseType}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-400 font-mono">{e.enrollmentDate}</td>
                          <td className="px-6 py-4 text-right">
                            <button className="text-slate-400 hover:text-indigo-600 transition-colors"><ChevronRight size={18} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="max-w-4xl mx-auto space-y-8 animate-in zoom-in-95 duration-500">
              <div className="text-center space-y-2">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Xavfsizlik Sozlamalari</h1>
                <p className="text-slate-500">Administrator hisobini himoyalash va kirish cheklovlari.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                      <Key size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800">Parolni Yangilash</h3>
                      <p className="text-xs text-slate-500">Oxirgi marta 3 oy oldin o'zgartirilgan</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Hozirgi Parol</label>
                      <input type="password" placeholder="••••••••" className="w-full px-4 py-3 border border-slate-100 bg-slate-50 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Yangi Parol</label>
                      <input type="password" placeholder="••••••••" className="w-full px-4 py-3 border border-slate-100 bg-slate-50 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all" />
                    </div>
                    <button className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg">Saqlash</button>
                  </div>
                </div>

                <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                      <ShieldCheck size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800">Ikki Faktorli Autentifikatsiya (2FA)</h3>
                      <p className="text-xs text-slate-500">Hisobingiz 100% himoyalangan</p>
                    </div>
                  </div>
                  <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-bold text-emerald-800">2FA Holati: Faol</span>
                      <div className="w-12 h-6 bg-emerald-500 rounded-full relative p-1 cursor-pointer">
                        <div className="w-4 h-4 bg-white rounded-full absolute right-1"></div>
                      </div>
                    </div>
                    <p className="text-xs text-emerald-700 leading-relaxed italic">Authenticator ilovasi orqali kirish tasdiqlanadi. Har bir kirishda 6 xonali kod talab qilinadi.</p>
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Brute-force Himoyasi</h4>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">Muvaffaqiyatsiz urinishlar limiti</span>
                      <span className="font-bold text-slate-800">5 marta</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">Bloklash vaqti</span>
                      <span className="font-bold text-slate-800">30 daqiqa</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
  collapsed?: boolean;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon, label, active, onClick, collapsed }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all duration-200 ${
      active 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
        : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600'
    }`}
  >
    <div className={`${active ? 'scale-110' : 'scale-100'} transition-transform`}>{icon}</div>
    {!collapsed && <span className="font-semibold text-sm whitespace-nowrap">{label}</span>}
  </button>
);

interface StatsCardProps {
  title: string;
  value: string | number;
  trend: string;
  icon: React.ReactNode;
  color: 'indigo' | 'emerald' | 'amber' | 'rose';
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, trend, icon, color }) => {
  const colorClasses = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100'
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl border ${colorClasses[color]}`}>
          {icon}
        </div>
        <span className={`text-xs font-bold px-2 py-1 rounded-lg ${trend.includes('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
          {trend}
        </span>
      </div>
      <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
    </div>
  );
};

export default App;

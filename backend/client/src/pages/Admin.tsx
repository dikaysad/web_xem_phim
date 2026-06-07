import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area 
} from "recharts";
import { 
  Users, Film, CreditCard, Activity, 
  ArrowUpRight, ArrowDownRight, TrendingUp,
  Settings, LogOut, LayoutDashboard, Database, UserCheck,
  Lock, ShieldAlert
} from "lucide-react";

const data = [
  { name: "Mon", revenue: 4000, users: 2400 },
  { name: "Tue", revenue: 3000, users: 1398 },
  { name: "Wed", revenue: 2000, users: 9800 },
  { name: "Thu", revenue: 2780, users: 3908 },
  { name: "Fri", revenue: 1890, users: 4800 },
  { name: "Sat", revenue: 2390, users: 3800 },
  { name: "Sun", revenue: 3490, users: 4300 },
];

export const Admin = () => {
  const { user, isAuthenticated, logout, openAuthModal } = useAuthStore();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen w-full relative flex items-center justify-center p-4 bg-black">
        {/* Background with cinematic overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=2059" 
            className="w-full h-full object-cover opacity-30"
            alt="Cinema background"
          />
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
        </div>

        <div className="relative z-10 w-full max-w-md text-center glass bg-black/80 p-8 rounded-3xl border border-white/10 shadow-2xl">
          <div className="w-16 h-16 bg-brand/10 border border-brand/20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-brand">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white mb-2">Yêu Cầu Đăng Nhập</h2>
          <p className="text-sm text-white/60 mb-8 font-medium font-sans">
            Vui lòng đăng nhập với tài khoản Quản trị viên để truy cập và quản lý hệ thống CineStream.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => openAuthModal("login")}
              className="w-full bg-brand py-4 rounded-xl font-bold hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_5px_15px_rgba(229,9,20,0.3)] cursor-pointer text-sm text-white focus:outline-none"
            >
              Đăng nhập / Đăng ký
            </button>
            <button
              onClick={() => navigate("/")}
              className="w-full bg-white/5 border border-white/10 py-4 rounded-xl font-bold hover:bg-white/10 active:scale-[0.98] transition-all cursor-pointer text-sm text-white focus:outline-none"
            >
              Quay lại trang chủ
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen w-full relative flex items-center justify-center p-4 bg-black">
        {/* Background with cinematic overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=2059" 
            className="w-full h-full object-cover opacity-30"
            alt="Cinema background"
          />
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
        </div>

        <div className="relative z-10 w-full max-w-md text-center glass bg-black/80 p-8 rounded-3xl border border-white/10 shadow-2xl">
          <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-red-500">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white mb-2">Từ Chối Truy Cập</h2>
          <p className="text-sm text-white/60 mb-8 font-medium font-sans">
            Tài khoản của bạn ({user?.email}) không có quyền truy cập trang quản trị. Vui lòng đăng nhập bằng tài khoản admin.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => {
                logout();
                setTimeout(() => openAuthModal("login"), 100);
              }}
              className="w-full bg-brand py-4 rounded-xl font-bold hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_5px_15px_rgba(229,9,20,0.3)] cursor-pointer text-sm text-white focus:outline-none"
            >
              Đăng xuất & Đăng nhập lại
            </button>
            <button
              onClick={() => navigate("/")}
              className="w-full bg-white/5 border border-white/10 py-4 rounded-xl font-bold hover:bg-white/10 active:scale-[0.98] transition-all cursor-pointer text-sm text-white focus:outline-none"
            >
              Quay lại trang chủ
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 flex flex-col p-6 fixed inset-y-0 bg-surface-soft">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tighter">ADMIN PANEL</span>
        </div>

        <nav className="flex-1 space-y-2">
          {[
            { icon: LayoutDashboard, label: "Dashboard", active: true },
            { icon: Film, label: "Movies" },
            { icon: Users, label: "Users" },
            { icon: CreditCard, label: "Subscriptions" },
            { icon: Database, label: "System Logs" },
            { icon: UserCheck, label: "Moderation" },
            { icon: Settings, label: "Settings" },
          ].map((item) => (
            <button 
              key={item.label}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                item.active ? "bg-brand text-white shadow-[0_5px_15px_rgba(229,9,20,0.3)]" : "text-white/40 hover:text-white hover:bg-white/5"
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>

        <button 
          onClick={() => logout()}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-500/10 transition-all mt-auto cursor-pointer text-left focus:outline-none"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-10">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold font-display">System Overview</h1>
            <p className="text-white/40">Welcome back, Admin. Here's what's happening today.</p>
          </div>
          <div className="flex items-center gap-4">
            <button className="bg-brand px-6 py-2.5 rounded-xl font-bold text-sm hover:scale-105 transition-all">
              Upload New Movie
            </button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          {[
            { label: "Total Revenue", value: "$124,592", icon: CreditCard, trend: "+12.5%", positive: true },
            { label: "Active Users", value: "48,294", icon: Users, trend: "+5.2%", positive: true },
            { label: "Total Movies", value: "1,294", icon: Film, trend: "+2", positive: true },
            { label: "Server Load", value: "32%", icon: Activity, trend: "-4%", positive: true },
          ].map((stat) => (
            <div key={stat.label} className="bg-surface-soft p-6 rounded-2xl border border-white/5 hover:border-brand/40 transition-colors group">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2.5 bg-white/5 rounded-xl group-hover:bg-brand/10 transition-colors">
                  <stat.icon className="w-5 h-5 text-white/60 group-hover:text-brand" />
                </div>
                <span className={`text-xs font-bold flex items-center gap-1 ${stat.positive ? "text-green-500" : "text-red-500"}`}>
                  {stat.trend} {stat.positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                </span>
              </div>
              <p className="text-white/40 text-sm mb-1">{stat.label}</p>
              <h3 className="text-3xl font-black">{stat.value}</h3>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          <div className="bg-surface-soft p-8 rounded-3xl border border-white/5">
            <h3 className="text-xl font-bold mb-8">Revenue Analytics</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E50914" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#E50914" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="name" stroke="#ffffff40" />
                  <YAxis stroke="#ffffff40" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#181818", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#E50914" fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-surface-soft p-8 rounded-3xl border border-white/5">
            <h3 className="text-xl font-bold mb-8">User Engagement</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="name" stroke="#ffffff40" />
                  <YAxis stroke="#ffffff40" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#181818", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }}
                  />
                  <Bar dataKey="users" fill="#ffffff" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Activity Table */}
        <div className="bg-surface-soft rounded-3xl border border-white/5 overflow-hidden">
          <div className="p-8 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-xl font-bold">Recent Uploads</h3>
            <button className="text-sm text-brand font-bold hover:underline">View All</button>
          </div>
          <table className="w-full text-left">
            <thead>
              <tr className="text-white/40 text-sm">
                <th className="px-8 py-4 font-normal">Movie Title</th>
                <th className="px-8 py-4 font-normal">Date Added</th>
                <th className="px-8 py-4 font-normal">Status</th>
                <th className="px-8 py-4 font-normal">Quality</th>
                <th className="px-8 py-4 font-normal text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {[
                { title: "Interstellar", date: "May 12, 2026", status: "Published", quality: "4K" },
                { title: "Inception", date: "May 11, 2026", status: "Published", quality: "4K" },
                { title: "The Dark Knight", date: "May 10, 2026", status: "Processing", quality: "HD" },
                { title: "Dune: Part Two", date: "May 09, 2026", status: "Review", quality: "4K" },
              ].map((row, i) => (
                <tr key={i} className="hover:bg-white/5 transition-colors">
                  <td className="px-8 py-4 font-bold">{row.title}</td>
                  <td className="px-8 py-4 text-white/60">{row.date}</td>
                  <td className="px-8 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      row.status === "Published" ? "bg-green-500/20 text-green-500" : 
                      row.status === "Processing" ? "bg-yellow-500/20 text-yellow-500" : "bg-blue-500/20 text-blue-500"
                    }`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="px-8 py-4 text-white/60">{row.quality}</td>
                  <td className="px-8 py-4 text-right">
                    <button className="text-white/40 hover:text-white transition-colors">Manage</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

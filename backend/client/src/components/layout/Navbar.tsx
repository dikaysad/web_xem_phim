import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, Bell, Menu, X, LogOut, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useAuthStore } from "../../store/useAuthStore";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const { user, isAuthenticated, logout, openAuthModal } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Click outside to close profile dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Live", path: "/live" },
    { name: "TV Shows", path: "/tv-shows" },
    { name: "Movies", path: "/movies" },
    ...(user?.role === "admin" ? [{ name: "Admin", path: "/admin" }] : []),
  ];

  return (
    <nav
      className={cn(
        "fixed top-0 w-full z-50 transition-all duration-500 px-4 md:px-12 py-4 flex items-center justify-between",
        isScrolled ? "bg-black/95 backdrop-blur-md border-b border-white/5" : "bg-transparent bg-gradient-to-b from-black/80 to-transparent"
      )}
    >
      <div className="flex items-center gap-10">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="text-[#E50914] font-black text-3xl tracking-tighter">CINESTREAM</span>
        </Link>

        <div className="hidden lg:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className={cn(
                "text-sm font-medium transition-colors hover:text-white/70",
                location.pathname === link.path ? "text-white border-b-2 border-brand pb-1" : "text-gray-300"
              )}
            >
              {link.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-6">
          <button className="hover:text-brand transition-colors cursor-pointer">
            <Search className="w-5 h-5" />
          </button>
          <button className="hover:text-brand transition-colors relative cursor-pointer">
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-brand rounded-full"></span>
          </button>
        </div>
        
        {isAuthenticated ? (
          <div className="flex items-center gap-3 pl-4 border-l border-white/10 relative" ref={dropdownRef}>
            <div className="hidden sm:block text-right select-none">
              <p className="text-xs font-bold text-white">{user?.name}</p>
              <p className="text-[10px] text-white/40 uppercase tracking-widest">{user?.role}</p>
            </div>
            <button 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/10 hover:border-brand transition-all cursor-pointer focus:outline-none"
            >
              <img src={user?.avatar} alt="Profile" className="w-full h-full object-cover" />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-white/10 bg-black/95 glass shadow-2xl p-2 z-50"
                >
                  <div className="px-4 py-3 border-b border-white/10 select-none">
                    <p className="text-sm font-bold text-white truncate">{user?.name}</p>
                    <p className="text-xs text-white/40 truncate">{user?.email}</p>
                  </div>
                  <div className="py-2 space-y-1">
                    {user?.role === "admin" && (
                      <Link
                        to="/admin"
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all"
                      >
                        <ShieldAlert className="w-4 h-4 text-brand" />
                        Quản trị hệ thống
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        setIsDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Đăng xuất
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button 
              className="lg:hidden p-2 text-white/60 hover:text-white cursor-pointer"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3 pl-4 border-l border-white/10">
            <button
              onClick={() => openAuthModal("register")}
              className="hidden sm:block px-4 py-2.5 rounded-xl text-sm font-bold text-gray-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
            >
              Đăng ký
            </button>
            <button
              onClick={() => openAuthModal("login")}
              className="px-5 py-2.5 rounded-xl text-sm font-bold bg-brand hover:bg-brand-hover text-white transition-all shadow-[0_4px_12px_rgba(229,9,20,0.3)] hover:scale-[1.03] active:scale-95 cursor-pointer"
            >
              Đăng nhập
            </button>
            <button 
              className="lg:hidden p-2 text-white/60 hover:text-white cursor-pointer"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-black/95 backdrop-blur-md border-b border-white/10 p-6 flex flex-col gap-4 lg:hidden"
          >
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-lg font-medium py-2 border-b border-white/5 text-white/90 hover:text-white"
              >
                {link.name}
              </Link>
            ))}
            {!isAuthenticated && (
              <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-white/10">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    openAuthModal("login");
                  }}
                  className="w-full py-3 rounded-xl font-bold bg-brand text-white text-center text-sm shadow-[0_4px_12px_rgba(229,9,20,0.3)] hover:bg-brand-hover transition-colors cursor-pointer"
                >
                  Đăng nhập
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    openAuthModal("register");
                  }}
                  className="w-full py-3 rounded-xl font-bold bg-white/5 border border-white/10 text-white text-center text-sm hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Đăng ký
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

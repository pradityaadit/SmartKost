import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Home,
  Building,
  ShoppingBag,
  User,
  LogOut,
  Bell,
  Menu,
  X,
} from "lucide-react";
import { AuthService } from "../utils/auth";
import { DataStorage } from "../utils/storage";

interface NavbarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onPageChange,
  onLogout,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false); // hamburger state
  const user = AuthService.getCurrentUser();
  const isAdmin = AuthService.isAdmin();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isAdmin) {
      const notifications = DataStorage.getNotifications();
      const unread = notifications.filter((n) => !n.isRead).length;
      setUnreadCount(unread);
    }
  }, [isAdmin]);

  const navItems = isAdmin
    ? [
        { id: "admin-dashboard", label: "Dashboard", icon: Home },
        { id: "admin-rooms", label: "Kelola Kamar", icon: Building },
        { id: "admin-shop", label: "Kelola Shop", icon: ShoppingBag },
        { id: "admin-members", label: "Member", icon: User },
      ]
    : [
        { id: "home", label: "Beranda", icon: Home },
        { id: "rooms", label: "Kamar", icon: Building },
        { id: "shop", label: "Shop", icon: ShoppingBag },
        { id: "profile", label: "Profil", icon: User },
      ];

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled ? "bg-white/80 backdrop-blur-xl shadow-lg" : "bg-transparent"
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", damping: 20, stiffness: 100 }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <motion.div
            className="flex items-center space-x-2"
            whileHover={{ scale: 1.05 }}
          >
            <Building className="w-8 h-8 text-blue-600" />
            <span className="font-bold text-xl text-slate-800">
              {isAdmin ? "Admin Panel" : "KosSmart"}
            </span>
          </motion.div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;

              return (
                <motion.button
                  key={item.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onPageChange(item.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-blue-600 text-white shadow-lg"
                      : "text-slate-600 hover:bg-white/60 hover:text-blue-600"
                  }`}
                >
                  <Icon size={18} />
                  <span className="font-medium">{item.label}</span>
                </motion.button>
              );
            })}

            {isAdmin && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onPageChange("notifications")}
                className="relative p-2 text-slate-600 hover:text-blue-600 transition-colors"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </motion.button>
            )}

            <motion.div className="flex items-center space-x-3 ml-4 pl-4 border-l border-slate-200">
              <img
                src={user?.photo}
                alt={user?.name}
                className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-md"
              />
              <span className="text-slate-700 font-medium">{user?.name}</span>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onLogout}
                className="p-2 text-slate-600 hover:text-red-600 transition-colors"
              >
                <LogOut size={18} />
              </motion.button>
            </motion.div>
          </div>

          {/* Mobile Hamburger */}
          <div className="md:hidden flex items-center">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-slate-700 hover:text-blue-600"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-white/95 backdrop-blur-xl shadow-lg border-t border-slate-200"
        >
          <div className="px-4 py-3 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onPageChange(item.id);
                    setIsOpen(false);
                  }}
                  className={`flex items-center space-x-3 w-full px-4 py-2 rounded-lg ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-slate-700 hover:bg-blue-50 hover:text-blue-600"
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {isAdmin && (
              <button
                onClick={() => {
                  onPageChange("notifications");
                  setIsOpen(false);
                }}
                className="relative flex items-center space-x-3 w-full px-4 py-2 rounded-lg text-slate-700 hover:bg-blue-50 hover:text-blue-600"
              >
                <Bell size={18} />
                <span>Notifikasi</span>
                {unreadCount > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            <div className="flex items-center space-x-3 px-4 py-3 border-t border-slate-200">
              <img
                src={user?.photo}
                alt={user?.name}
                className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-md"
              />
              <span className="flex-1 text-slate-700 font-medium">
                {user?.name}
              </span>
              <button
                onClick={onLogout}
                className="p-2 text-slate-600 hover:text-red-600"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
};

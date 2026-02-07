import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Package, History, Store, Settings, Moon, Sun } from 'lucide-react';
import { clsx } from 'clsx';
import { useTheme } from '../context/ThemeContext';

const Sidebar = () => {
  const { isDarkMode, toggleTheme } = useTheme();

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/pos', icon: ShoppingCart, label: 'Kasir (POS)' },
    { to: '/products', icon: Package, label: 'Produk' },
    { to: '/history', icon: History, label: 'Riwayat' },
    { to: '/settings', icon: Settings, label: 'Pengaturan' },
  ];

  return (
    <aside className="w-20 lg:w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col h-screen fixed left-0 top-0 z-20 transition-all duration-300">
      <div className="h-16 flex items-center justify-center lg:justify-between lg:px-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Store className="w-6 h-6 text-white" />
          </div>
          <span className="ml-3 font-bold text-xl text-gray-800 dark:text-white hidden lg:block">RAKA (POS)</span>
        </div>
      </div>

      <nav className="flex-1 py-6 flex flex-col gap-2 px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              clsx(
                "flex items-center p-3 rounded-xl transition-colors duration-200 group",
                isActive
                  ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                  : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-200"
              )
            }
          >
            <item.icon className="w-6 h-6 lg:mr-3" />
            <span className="font-medium hidden lg:block">{item.label}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-center lg:justify-start p-3 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors mb-4"
        >
          {isDarkMode ? <Sun className="w-6 h-6 lg:mr-3" /> : <Moon className="w-6 h-6 lg:mr-3" />}
          <span className="font-medium hidden lg:block">{isDarkMode ? 'Mode Terang' : 'Mode Gelap'}</span>
        </button>

        <div className="hidden lg:block bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-4 text-white">
          <p className="text-xs font-medium opacity-80">Status Sistem</p>
          <div className="flex items-center mt-1">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse mr-2"></div>
            <span className="text-sm font-bold">Online</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthService } from './utils/auth';
import { useAdminShortcut } from './hooks/useAdminShortcut';
import { AuthForm } from './components/auth/AuthForm';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/user/HomePage';
import { RoomsPage } from './components/user/RoomsPage';
import { ShopPage } from './components/user/ShopPage';
import { ProfilePage } from './components/user/ProfilePage';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminRooms } from './components/admin/AdminRooms';
import { AdminShop } from './components/admin/AdminShop';
import { AdminMembers } from './components/admin/AdminMembers';
import { NotificationsPage } from './components/admin/NotificationsPage';
import { DataStorage } from './utils/storage';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize data from JSON files to localStorage
    const initializeData = async () => {
      try {
        // Check if data already exists in localStorage
        if (!localStorage.getItem('users')) {
          const usersData = await import('./data/users.json');
          localStorage.setItem('users', JSON.stringify(usersData.default));
        }
        if (!localStorage.getItem('rooms')) {
          const roomsData = await import('./data/rooms.json');
          localStorage.setItem('rooms', JSON.stringify(roomsData.default));
        }
        if (!localStorage.getItem('products')) {
          const shopData = await import('./data/shop.json');
          localStorage.setItem('products', JSON.stringify(shopData.default));
        }
        if (!localStorage.getItem('rentals')) {
          const rentalsData = await import('./data/rentals.json');
          localStorage.setItem('rentals', JSON.stringify(rentalsData.default));
        }
        if (!localStorage.getItem('orders')) {
          const checkoutData = await import('./data/checkout.json');
          localStorage.setItem('orders', JSON.stringify(checkoutData.default));
        }
        if (!localStorage.getItem('notifications')) {
          const notificationsData = await import('./data/notifications.json');
          localStorage.setItem('notifications', JSON.stringify(notificationsData.default));
        }
      } catch (error) {
        console.warn('Some data files might be missing, using empty arrays');
      }
      
      setIsAuthenticated(AuthService.isAuthenticated());
      setIsLoading(false);
    };

    initializeData();
  }, []);

  useEffect(() => {
    const user = AuthService.getCurrentUser();
    if (user) {
      if (user.role === 'admin') {
        setCurrentPage('admin-dashboard');
      } else {
        setCurrentPage('home');
      }
    }
  }, [isAuthenticated]);

  const handleAdminShortcut = () => {
    if (!isAuthenticated) {
      // Auto-login as admin
      AuthService.login('admin@kos.com', 'admin123').then(result => {
        if (result.success) {
          setIsAuthenticated(true);
          setCurrentPage('admin-dashboard');
        }
      });
    }
  };

  useAdminShortcut(handleAdminShortcut);

  const handleAuthSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    AuthService.logout();
    setIsAuthenticated(false);
    setCurrentPage('home');
  };

  const renderPage = () => {
    if (!isAuthenticated) {
      return <AuthForm onAuthSuccess={handleAuthSuccess} />;
    }

    const user = AuthService.getCurrentUser();
    const isAdmin = user?.role === 'admin';

    switch (currentPage) {
      // User pages
      case 'home':
        return <HomePage onPageChange={setCurrentPage} />;
      case 'rooms':
        return <RoomsPage />;
      case 'shop':
        return <ShopPage />;
      case 'profile':
        return <ProfilePage />;
      
      // Admin pages
      case 'admin-dashboard':
        return <AdminDashboard />;
      case 'admin-rooms':
        return <AdminRooms />;
      case 'admin-shop':
        return <AdminShop />;
      case 'admin-members':
        return <AdminMembers />;
      case 'notifications':
        return <NotificationsPage />;
      
      default:
        return isAdmin ? <AdminDashboard /> : <HomePage onPageChange={setCurrentPage} />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50">
      {isAuthenticated && (
        <Navbar
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          onLogout={handleLogout}
        />
      )}
      
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className={isAuthenticated ? 'pt-16' : ''}
        >
          {renderPage()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default App;
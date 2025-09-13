import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building, Users, ShoppingBag, DollarSign, TrendingUp, Calendar } from 'lucide-react';
import { Room, Rental, Order, User } from '../../types';
import { DataStorage } from '../../utils/storage';
import { Card } from '../ui/Card';

export const AdminDashboard: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    setRooms(DataStorage.getRooms());
    setRentals(DataStorage.getRentals());
    setOrders(DataStorage.getOrders());
    setUsers(DataStorage.getUsers());
  }, []);

  const stats = {
    totalRooms: rooms.length,
    availableRooms: rooms.filter(room => room.status === 'available').length,
    occupiedRooms: rooms.filter(room => room.status === 'occupied').length,
    activeRentals: rentals.filter(rental => rental.status === 'active').length,
    pendingOrders: orders.filter(order => order.status === 'pending').length,
    totalUsers: users.filter(user => user.role === 'user').length,
  };

  const revenue = {
    fromRentals: rentals
      .filter(rental => rental.status === 'active')
      .reduce((total, rental) => total + rental.totalPrice, 0),
    fromOrders: orders
      .filter(order => order.status === 'completed')
      .reduce((total, order) => total + order.total, 0),
  };

  const totalRevenue = revenue.fromRentals + revenue.fromOrders;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(price);
  };

  const statCards = [
    {
      title: 'Total Kamar',
      value: stats.totalRooms,
      icon: Building,
      color: 'from-blue-600 to-blue-700',
      subtitle: `${stats.availableRooms} tersedia, ${stats.occupiedRooms} terisi`
    },
    {
      title: 'Penyewa Aktif',
      value: stats.activeRentals,
      icon: Users,
      color: 'from-emerald-600 to-emerald-700',
      subtitle: `dari ${stats.totalUsers} total member`
    },
    {
      title: 'Pesanan Pending',
      value: stats.pendingOrders,
      icon: ShoppingBag,
      color: 'from-orange-600 to-orange-700',
      subtitle: 'Menunggu konfirmasi'
    },
    {
      title: 'Total Revenue',
      value: formatPrice(totalRevenue),
      icon: DollarSign,
      color: 'from-purple-600 to-purple-700',
      subtitle: 'Pendapatan keseluruhan'
    }
  ];

  const recentActivities = [
    ...rentals.slice(-5).map(rental => ({
      id: rental.id,
      type: 'rental',
      message: `Booking kamar baru oleh user`,
      time: rental.createdAt,
      status: rental.status
    })),
    ...orders.slice(-5).map(order => ({
      id: order.id,
      type: 'order',
      message: `Pesanan ${order.items.length} item`,
      time: order.createdAt,
      status: order.status
    }))
  ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 10);

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-slate-800 mb-2">Dashboard Admin</h1>
          <p className="text-xl text-slate-600">Ringkasan dan statistik kos management</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card hover={false} className="text-center">
                  <div className={`w-16 h-16 bg-gradient-to-r ${stat.color} rounded-2xl mx-auto mb-4 flex items-center justify-center`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-600 mb-2">{stat.title}</h3>
                  <p className="text-3xl font-bold text-slate-800 mb-2">{stat.value}</p>
                  <p className="text-sm text-slate-500">{stat.subtitle}</p>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Revenue Breakdown */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <div className="flex items-center mb-6">
                <TrendingUp className="w-6 h-6 text-blue-600 mr-2" />
                <h3 className="text-2xl font-semibold">Breakdown Revenue</h3>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-blue-50 rounded-xl">
                  <div>
                    <p className="font-semibold text-slate-800">Dari Sewa Kamar</p>
                    <p className="text-sm text-slate-600">{stats.activeRentals} kamar aktif</p>
                  </div>
                  <p className="text-2xl font-bold text-blue-600">{formatPrice(revenue.fromRentals)}</p>
                </div>
                
                <div className="flex justify-between items-center p-4 bg-emerald-50 rounded-xl">
                  <div>
                    <p className="font-semibold text-slate-800">Dari Pesanan</p>
                    <p className="text-sm text-slate-600">{orders.filter(o => o.status === 'completed').length} pesanan selesai</p>
                  </div>
                  <p className="text-2xl font-bold text-emerald-600">{formatPrice(revenue.fromOrders)}</p>
                </div>
                
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <p className="text-xl font-bold text-slate-800">Total Revenue</p>
                    <p className="text-3xl font-bold text-purple-600">{formatPrice(totalRevenue)}</p>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Recent Activities */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card>
              <div className="flex items-center mb-6">
                <Calendar className="w-6 h-6 text-blue-600 mr-2" />
                <h3 className="text-2xl font-semibold">Aktivitas Terbaru</h3>
              </div>
              
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {recentActivities.map((activity, index) => (
                  <div key={activity.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                    <div>
                      <p className="font-medium text-slate-800">{activity.message}</p>
                      <p className="text-sm text-slate-500">
                        {new Date(activity.time).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      activity.status === 'active' || activity.status === 'completed' 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : activity.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {activity.status}
                    </span>
                  </div>
                ))}
                {recentActivities.length === 0 && (
                  <p className="text-slate-500 text-center py-8">Belum ada aktivitas</p>
                )}
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
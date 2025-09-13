import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Camera, Calendar, Home, CreditCard, Trash2 } from 'lucide-react';
import { User as UserType, Rental, Order, Room } from '../../types';
import { DataStorage } from '../../utils/storage';
import { AuthService } from '../../utils/auth';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';

export const ProfilePage: React.FC = () => {
  const [user, setUser] = useState<UserType | null>(null);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    photo: ''
  });
  const [alert, setAlert] = useState<{ show: boolean; type: 'success' | 'error'; message: string }>({
    show: false,
    type: 'success',
    message: ''
  });

  useEffect(() => {
    const currentUser = AuthService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      setFormData({
        name: currentUser.name,
        email: currentUser.email,
        phone: currentUser.phone,
        photo: currentUser.photo
      });
    }
    
    setRentals(DataStorage.getRentals());
    setOrders(DataStorage.getOrders());
    setRooms(DataStorage.getRooms());
  }, []);

  const userRentals = rentals.filter(rental => rental.userId === user?.id);
  const userOrders = orders.filter(order => order.userId === user?.id);
  const activeRental = userRentals.find(rental => rental.status === 'active');
  const currentRoom = activeRental ? rooms.find(room => room.id === activeRental.roomId) : null;

  const handleSaveProfile = () => {
    if (!user) return;

    const users = DataStorage.getUsers();
    const updatedUsers = users.map(u => 
      u.id === user.id ? { ...u, ...formData } : u
    );
    
    DataStorage.saveUsers(updatedUsers);
    
    const updatedUser = { ...user, ...formData };
    setUser(updatedUser);
    AuthService.setCurrentUser(updatedUser);
    
    setAlert({
      show: true,
      type: 'success',
      message: 'Profil berhasil diperbarui!'
    });
    
    setEditMode(false);
  };

  const handleDeleteRental = (rentalId: string) => {
    const updatedRentals = rentals.filter(rental => rental.id !== rentalId);
    setRentals(updatedRentals);
    DataStorage.saveRentals(updatedRentals);
    
    setAlert({
      show: true,
      type: 'success',
      message: 'Tagihan berhasil dihapus!'
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending' },
      waiting_confirmation: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Menunggu Konfirmasi' },
      active: { bg: 'bg-emerald-100', text: 'text-emerald-800', label: 'Aktif' },
      completed: { bg: 'bg-emerald-100', text: 'text-emerald-800', label: 'Selesai' },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', label: 'Ditolak' },
      expired: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Kadaluarsa' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  if (!user) return null;

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-slate-800 mb-2">Profil Saya</h1>
          <p className="text-xl text-slate-600">Kelola informasi pribadi dan riwayat transaksi</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <Card>
              <div className="text-center mb-6">
                <div className="relative inline-block">
                  <img
                    src={user.photo}
                    alt={user.name}
                    className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-4 border-white shadow-lg"
                  />
                  {editMode && (
                    <button className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full shadow-lg hover:bg-blue-700 transition-colors">
                      <Camera size={16} />
                    </button>
                  )}
                </div>
                <h2 className="text-2xl font-bold text-slate-800">{user.name}</h2>
                <p className="text-slate-600">{user.email}</p>
              </div>

              {editMode ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Nama</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    />
                  </div>
                  <div className="flex space-x-2">
                    <Button onClick={handleSaveProfile} className="flex-1">Simpan</Button>
                    <Button 
                      variant="secondary" 
                      onClick={() => setEditMode(false)}
                      className="flex-1"
                    >
                      Batal
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Phone:</span>
                    <span className="font-semibold">{user.phone}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Member sejak:</span>
                    <span className="font-semibold">{formatDate(user.createdAt)}</span>
                  </div>
                  <Button onClick={() => setEditMode(true)} className="w-full">
                    Edit Profil
                  </Button>
                </div>
              )}
            </Card>

            {/* Current Room Info */}
            {activeRental && currentRoom && (
              <Card className="mt-6">
                <div className="flex items-center mb-4">
                  <Home className="w-6 h-6 text-blue-600 mr-2" />
                  <h3 className="text-xl font-semibold">Kamar Saya</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Nomor Kamar:</span>
                    <span className="font-semibold">{currentRoom.number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Durasi:</span>
                    <span className="font-semibold">{activeRental.duration}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Berakhir:</span>
                    <span className="font-semibold">{formatDate(activeRental.endDate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Status:</span>
                    {getStatusBadge(activeRental.status)}
                  </div>
                </div>
              </Card>
            )}
          </motion.div>

          {/* Rental History */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <div className="space-y-6">
              {/* Rental History */}
              <Card>
                <div className="flex items-center mb-6">
                  <Calendar className="w-6 h-6 text-blue-600 mr-2" />
                  <h3 className="text-2xl font-semibold">Tagihan Sewa</h3>
                </div>
                
                {userRentals.length > 0 ? (
                  <div className="space-y-4">
                    {userRentals.map(rental => {
                      const room = rooms.find(r => r.id === rental.roomId);
                      return (
                        <div key={rental.id} className="bg-slate-50 rounded-xl p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h4 className="font-semibold text-lg">Kamar {room?.number}</h4>
                              <p className="text-slate-600">{rental.duration}</p>
                              <p className="text-sm text-slate-500">
                                {formatDate(rental.startDate)} - {formatDate(rental.endDate)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold text-blue-600 mb-2">
                                {formatPrice(rental.totalPrice)}
                              </p>
                              {getStatusBadge(rental.status)}
                            </div>
                          </div>
                          {rental.status === 'rejected' && (
                            <div className="flex justify-end">
                              <Button
                                onClick={() => handleDeleteRental(rental.id)}
                                variant="danger"
                                size="sm"
                                className="flex items-center space-x-2"
                              >
                                <Trash2 size={16} />
                                <span>Hapus</span>
                              </Button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-slate-500 text-center py-8">Belum ada riwayat sewa</p>
                )}
              </Card>

              {/* Order History */}
              <Card>
                <div className="flex items-center mb-6">
                  <CreditCard className="w-6 h-6 text-blue-600 mr-2" />
                  <h3 className="text-2xl font-semibold">Riwayat Pesanan</h3>
                </div>
                
                {userOrders.length > 0 ? (
                  <div className="space-y-4">
                    {userOrders.map(order => (
                      <div key={order.id} className="bg-slate-50 rounded-xl p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-semibold">
                              {order.items.map(item => item.product.name).join(', ')}
                            </h4>
                            <p className="text-slate-600">
                              {order.deliveryType === 'room' ? `Kamar ${order.roomNumber}` : 'Take Away'}
                            </p>
                            <p className="text-sm text-slate-500">{formatDate(order.createdAt)}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-blue-600 mb-2">
                              {formatPrice(order.total)}
                            </p>
                            {getStatusBadge(order.status)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500 text-center py-8">Belum ada riwayat pesanan</p>
                )}
              </Card>
            </div>
          </motion.div>
        </div>
      </div>

      <Alert
        isOpen={alert.show}
        onClose={() => setAlert(prev => ({ ...prev, show: false }))}
        type={alert.type}
        title={alert.type === 'success' ? 'Berhasil!' : 'Error!'}
        message={alert.message}
      />
    </div>
  );
};
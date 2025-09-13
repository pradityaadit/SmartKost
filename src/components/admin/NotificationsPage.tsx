import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, CheckCircle, XCircle, Eye, Calendar, User, Home, ShoppingBag, Trash2 } from 'lucide-react';
import { Notification, Rental, Order, User as UserType, Room } from '../../types';
import { DataStorage } from '../../utils/storage';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Alert } from '../ui/Alert';

export const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserType[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [alert, setAlert] = useState<{ show: boolean; type: 'success' | 'error'; message: string }>({
    show: false,
    type: 'success',
    message: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setNotifications(DataStorage.getNotifications());
    setRentals(DataStorage.getRentals());
    setOrders(DataStorage.getOrders());
    setUsers(DataStorage.getUsers());
    setRooms(DataStorage.getRooms());
  };

  const markAsRead = (notificationId: string) => {
    const updatedNotifications = notifications.map(notif =>
      notif.id === notificationId ? { ...notif, isRead: true } : notif
    );
    setNotifications(updatedNotifications);
    DataStorage.saveNotifications(updatedNotifications);
  };

  const handleValidateRental = (rentalId: string, notificationId: string) => {
    // Update rental status
    const updatedRentals = rentals.map(rental =>
      rental.id === rentalId ? { ...rental, status: 'active' as const } : rental
    );
    setRentals(updatedRentals);
    DataStorage.saveRentals(updatedRentals);

    // Mark notification as read
    markAsRead(notificationId);

    setAlert({
      show: true,
      type: 'success',
      message: 'Rental berhasil divalidasi!'
    });

    setShowDetailModal(false);
    loadData();
  };

  const handleRejectRental = (rentalId: string, notificationId: string) => {
    // Update rental status
    const updatedRentals = rentals.map(rental =>
      rental.id === rentalId ? { ...rental, status: 'rejected' as const } : rental
    );
    setRentals(updatedRentals);
    DataStorage.saveRentals(updatedRentals);

    // Update room status back to available
    const rental = rentals.find(r => r.id === rentalId);
    if (rental) {
      const updatedRooms = rooms.map(room =>
        room.id === rental.roomId ? { ...room, status: 'available' as const } : room
      );
      setRooms(updatedRooms);
      DataStorage.saveRooms(updatedRooms);
    }

    // Mark notification as read
    markAsRead(notificationId);

    setAlert({
      show: true,
      type: 'success',
      message: 'Rental ditolak!'
    });

    setShowDetailModal(false);
    loadData();
  };

  const handleValidateOrder = (orderId: string, notificationId: string) => {
    // Update order status
    const updatedOrders = orders.map(order =>
      order.id === orderId ? { ...order, status: 'completed' as const } : order
    );
    setOrders(updatedOrders);
    DataStorage.saveOrders(updatedOrders);

    // Mark notification as read
    markAsRead(notificationId);

    setAlert({
      show: true,
      type: 'success',
      message: 'Pesanan berhasil divalidasi!'
    });

    setShowDetailModal(false);
    loadData();
  };

  const handleRejectOrder = (orderId: string, notificationId: string) => {
    // Update order status
    const updatedOrders = orders.map(order =>
      order.id === orderId ? { ...order, status: 'rejected' as const } : order
    );
    setOrders(updatedOrders);
    DataStorage.saveOrders(updatedOrders);

    // Mark notification as read
    markAsRead(notificationId);

    setAlert({
      show: true,
      type: 'success',
      message: 'Pesanan ditolak!'
    });

    setShowDetailModal(false);
    loadData();
  };

  const handleDeleteNotification = (notificationId: string) => {
    if (window.confirm('Yakin ingin menghapus notifikasi ini?')) {
      const updatedNotifications = notifications.filter(notif => notif.id !== notificationId);
      setNotifications(updatedNotifications);
      DataStorage.saveNotifications(updatedNotifications);

      setAlert({
        show: true,
        type: 'success',
        message: 'Notifikasi berhasil dihapus!'
      });
    }
  };

  const openDetailModal = (notification: Notification) => {
    setSelectedNotification(notification);
    setShowDetailModal(true);
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(price);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'booking':
        return Home;
      case 'order':
        return ShoppingBag;
      default:
        return Bell;
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const sortedNotifications = notifications.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const renderDetailContent = () => {
    if (!selectedNotification) return null;

    const { type, data } = selectedNotification;

    if (type === 'booking') {
      const rental = rentals.find(r => r.id === data.rentalId);
      const room = rental ? rooms.find(r => r.id === rental.roomId) : null;
      
      if (!rental || !room) return <p>Data rental tidak ditemukan</p>;

      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Info Booking</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-600">Kamar:</span>
                  <span className="font-semibold">{room.number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Durasi:</span>
                  <span className="font-semibold">{rental.duration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Total:</span>
                  <span className="font-semibold text-blue-600">{formatPrice(rental.totalPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Status:</span>
                  <span className={`px-2 py-1 rounded-full text-sm font-semibold ${
                    rental.status === 'active' ? 'bg-emerald-100 text-emerald-800' :
                    rental.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {rental.status === 'active' ? 'Aktif' : 
                     rental.status === 'pending' ? 'Pending' : 'Ditolak'}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Bukti Transfer</h3>
              <img 
                src={rental.paymentProof} 
                alt="Bukti Transfer"
                className="w-full h-48 object-cover rounded-xl border"
              />
            </div>
          </div>

          {rental.status === 'pending' && (
            <div className="flex space-x-4">
              <Button
                onClick={() => handleValidateRental(rental.id, selectedNotification.id)}
                variant="success"
                className="flex-1"
              >
                <CheckCircle size={18} className="mr-2" />
                Validasi
              </Button>
              <Button
                onClick={() => handleRejectRental(rental.id, selectedNotification.id)}
                variant="danger"
                className="flex-1"
              >
                <XCircle size={18} className="mr-2" />
                Tolak
              </Button>
            </div>
          )}
        </div>
      );
    }

    if (type === 'order') {
      const order = orders.find(o => o.id === data.orderId);
      
      if (!order) return <p>Data pesanan tidak ditemukan</p>;

      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Info Pesanan</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-600">Nama:</span>
                  <span className="font-semibold">{order.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Pengiriman:</span>
                  <span className="font-semibold">
                    {order.deliveryType === 'room' ? `Kamar ${order.roomNumber}` : 'Take Away'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Total:</span>
                  <span className="font-semibold text-blue-600">{formatPrice(order.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Status:</span>
                  <span className={`px-2 py-1 rounded-full text-sm font-semibold ${
                    order.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                    order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {order.status === 'completed' ? 'Selesai' : 
                     order.status === 'pending' ? 'Pending' : 'Ditolak'}
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <h4 className="font-semibold mb-2">Item Pesanan:</h4>
                <div className="space-y-2">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span>{item.product.name} x{item.quantity}</span>
                      <span>{formatPrice(item.product.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Bukti Transfer</h3>
              <img 
                src={order.paymentProof} 
                alt="Bukti Transfer"
                className="w-full h-48 object-cover rounded-xl border"
              />
            </div>
          </div>

          {order.status === 'pending' && (
            <div className="flex space-x-4">
              <Button
                onClick={() => handleValidateOrder(order.id, selectedNotification.id)}
                variant="success"
                className="flex-1"
              >
                <CheckCircle size={18} className="mr-2" />
                Validasi
              </Button>
              <Button
                onClick={() => handleRejectOrder(order.id, selectedNotification.id)}
                variant="danger"
                className="flex-1"
              >
                <XCircle size={18} className="mr-2" />
                Tolak
              </Button>
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-slate-800 mb-2">Notifikasi</h1>
              <p className="text-xl text-slate-600">Kelola notifikasi dan validasi transaksi</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="bg-white/70 backdrop-blur-lg rounded-2xl p-4 shadow-lg border border-white/20">
                <div className="flex items-center space-x-2">
                  <Bell className="w-6 h-6 text-blue-600" />
                  <span className="text-lg font-semibold text-slate-800">
                    {unreadCount} Belum Dibaca
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {sortedNotifications.length > 0 ? (
          <div className="space-y-4">
            {sortedNotifications.map((notification, index) => {
              const Icon = getNotificationIcon(notification.type);
              
              return (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className={`cursor-pointer transition-all duration-200 ${
                    !notification.isRead ? 'ring-2 ring-blue-200 bg-blue-50/50' : ''
                  }`}>
                    <div className="flex items-start space-x-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        notification.type === 'booking' ? 'bg-blue-100 text-blue-600' :
                        notification.type === 'order' ? 'bg-emerald-100 text-emerald-600' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        <Icon size={20} />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-slate-800 mb-1">
                              {notification.message}
                            </h3>
                            <div className="flex items-center text-sm text-slate-500 space-x-4">
                              <div className="flex items-center">
                                <User size={14} className="mr-1" />
                                {notification.userName}
                              </div>
                              <div className="flex items-center">
                                <Calendar size={14} className="mr-1" />
                                {formatDate(notification.createdAt)}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            {!notification.isRead && (
                              <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                            )}
                            <Button
                              onClick={() => openDetailModal(notification)}
                              variant="secondary"
                              size="sm"
                              className="flex items-center space-x-1"
                            >
                              <Eye size={16} />
                              <span>Detail</span>
                            </Button>
                            <Button
                              onClick={() => handleDeleteNotification(notification.id)}
                              variant="danger"
                              size="sm"
                              className="flex items-center space-x-1"
                            >
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <Card>
            <div className="text-center py-12">
              <Bell size={48} className="mx-auto text-slate-400 mb-4" />
              <h3 className="text-xl font-semibold text-slate-600 mb-2">Tidak ada notifikasi</h3>
              <p className="text-slate-500">Notifikasi baru akan muncul di sini</p>
            </div>
          </Card>
        )}

        {/* Detail Modal */}
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title={selectedNotification ? `Detail ${selectedNotification.type === 'booking' ? 'Booking' : 'Pesanan'}` : ''}
          size="xl"
        >
          {renderDetailContent()}
        </Modal>

        <Alert
          isOpen={alert.show}
          onClose={() => setAlert(prev => ({ ...prev, show: false }))}
          type={alert.type}
          title={alert.type === 'success' ? 'Berhasil!' : 'Error!'}
          message={alert.message}
        />
      </div>
    </div>
  );
};
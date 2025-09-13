import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Calendar, Home, Phone, Mail, Trash2 } from 'lucide-react';
import { User as UserType, Rental, Room } from '../../types';
import { DataStorage } from '../../utils/storage';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';

export const AdminMembers: React.FC = () => {
  const [users, setUsers] = useState<UserType[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [alert, setAlert] = useState<{ show: boolean; type: 'success' | 'error'; message: string }>({
    show: false,
    type: 'success',
    message: ''
  });

  useEffect(() => {
    setUsers(DataStorage.getUsers());
    setRentals(DataStorage.getRentals());
    setRooms(DataStorage.getRooms());
  }, []);

  const members = users.filter(user => user.role === 'user');

  const getUserRental = (userId: string) => {
    return rentals.find(rental => rental.userId === userId && rental.status === 'active');
  };

  const getUserRoom = (userId: string) => {
    const rental = getUserRental(userId);
    if (!rental) return null;
    return rooms.find(room => room.id === rental.roomId);
  };

  const handleDeleteRental = (rentalId: string) => {
    if (window.confirm('Yakin ingin menghapus data sewa ini?')) {
      const updatedRentals = rentals.filter(rental => rental.id !== rentalId);
      setRentals(updatedRentals);
      DataStorage.saveRentals(updatedRentals);

      // Update room status to available
      const rental = rentals.find(r => r.id === rentalId);
      if (rental) {
        const updatedRooms = rooms.map(room =>
          room.id === rental.roomId ? { ...room, status: 'available' as const } : room
        );
        setRooms(updatedRooms);
        DataStorage.saveRooms(updatedRooms);
      }

      setAlert({
        show: true,
        type: 'success',
        message: 'Data sewa berhasil dihapus!'
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(price);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending' },
      waiting_confirmation: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Menunggu Konfirmasi' },
      active: { bg: 'bg-emerald-100', text: 'text-emerald-800', label: 'Aktif' },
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

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-slate-800 mb-2">Kelola Member</h1>
          <p className="text-xl text-slate-600">Manajemen penghuni kos dan data sewa</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card hover={false}>
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mr-4">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Total Member</p>
                <p className="text-2xl font-bold text-slate-800">{members.length}</p>
              </div>
            </div>
          </Card>
          
          <Card hover={false}>
            <div className="flex items-center">
              <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center mr-4">
                <Home className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Penyewa Aktif</p>
                <p className="text-2xl font-bold text-slate-800">
                  {rentals.filter(r => r.status === 'active').length}
                </p>
              </div>
            </div>
          </Card>

          <Card hover={false}>
            <div className="flex items-center">
              <div className="w-12 h-12 bg-orange-600 rounded-xl flex items-center justify-center mr-4">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Pending</p>
                <p className="text-2xl font-bold text-slate-800">
                  {rentals.filter(r => r.status === 'pending').length}
                </p>
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {members.map((member, index) => {
            const rental = getUserRental(member.id);
            const room = getUserRoom(member.id);
            
            return (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card>
                  <div className="flex items-start space-x-4">
                    <img
                      src={member.photo}
                      alt={member.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-lg"
                    />
                    
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-slate-800 mb-1">{member.name}</h3>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm text-slate-600">
                          <Mail size={14} className="mr-2" />
                          {member.email}
                        </div>
                        <div className="flex items-center text-sm text-slate-600">
                          <Phone size={14} className="mr-2" />
                          {member.phone}
                        </div>
                        <div className="flex items-center text-sm text-slate-600">
                          <Calendar size={14} className="mr-2" />
                          Member sejak {formatDate(member.createdAt)}
                        </div>
                      </div>

                      {rental && room ? (
                        <div className="bg-slate-50 rounded-xl p-4 mb-4">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h4 className="font-semibold text-lg">Kamar {room.number}</h4>
                              <p className="text-slate-600">{rental.duration}</p>
                              <p className="text-sm text-slate-500">
                                {formatDate(rental.startDate)} - {formatDate(rental.endDate)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-xl font-bold text-blue-600 mb-2">
                                {formatPrice(rental.totalPrice)}
                              </p>
                              {getStatusBadge(rental.status)}
                            </div>
                          </div>
                          
                          <div className="flex justify-end">
                            <Button
                              onClick={() => handleDeleteRental(rental.id)}
                              variant="danger"
                              size="sm"
                              className="flex items-center space-x-2"
                            >
                              <Trash2 size={16} />
                              <span>Hapus Sewa</span>
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-yellow-50 rounded-xl p-4">
                          <p className="text-yellow-800 font-medium">Belum menyewa kamar</p>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {members.length === 0 && (
          <Card>
            <div className="text-center py-12">
              <User size={48} className="mx-auto text-slate-400 mb-4" />
              <h3 className="text-xl font-semibold text-slate-600 mb-2">Belum ada member</h3>
              <p className="text-slate-500">Member yang mendaftar akan muncul di sini</p>
            </div>
          </Card>
        )}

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
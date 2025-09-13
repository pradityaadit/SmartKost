import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Wifi, Car, Bath, Bed, Calendar, Upload, CheckCircle } from 'lucide-react';
import { Room, Rental } from '../../types';
import { DataStorage } from '../../utils/storage';
import { AuthService } from '../../utils/auth';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Alert } from '../ui/Alert';

export const RoomsPage: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [bookingModal, setBookingModal] = useState(false);
  const [duration, setDuration] = useState('');
  const [paymentProof, setPaymentProof] = useState('');
  const [alert, setAlert] = useState<{ show: boolean; type: 'success' | 'error'; message: string }>({
    show: false,
    type: 'success',
    message: ''
  });

  useEffect(() => {
    setRooms(DataStorage.getRooms());
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setPaymentProof(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBooking = () => {
    if (!duration || !paymentProof) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Mohon lengkapi durasi sewa dan upload bukti transfer!'
      });
      return;
    }

    const user = AuthService.getCurrentUser();
    if (!user || !selectedRoom) return;

    const durationMonths = parseInt(duration);
    const totalPrice = selectedRoom.price * durationMonths;
    const startDate = new Date().toISOString().split('T')[0];
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + durationMonths);

    const rental: Rental = {
      id: `rental-${Date.now()}`,
      userId: user.id,
      roomId: selectedRoom.id,
      startDate,
      endDate: endDate.toISOString().split('T')[0],
      duration: `${durationMonths} bulan`,
      totalPrice,
      status: 'pending',
      paymentProof,
      createdAt: new Date().toISOString()
    };

    // Save rental
    const rentals = DataStorage.getRentals();
    rentals.push(rental);
    DataStorage.saveRentals(rentals);

    // Update room status
    const updatedRooms = rooms.map(room =>
      room.id === selectedRoom.id ? { ...room, status: 'occupied' as const } : room
    );
    setRooms(updatedRooms);
    DataStorage.saveRooms(updatedRooms);

    // Create notification for admin
    const notifications = DataStorage.getNotifications();
    notifications.push({
      id: `notif-${Date.now()}`,
      type: 'booking',
      userId: user.id,
      userName: user.name,
      message: `${user.name} booking kamar ${selectedRoom.number}, menunggu validasi.`,
      isRead: false,
      createdAt: new Date().toISOString(),
      data: { rentalId: rental.id, roomNumber: selectedRoom.number }
    });
    DataStorage.saveNotifications(notifications);

    setAlert({
      show: true,
      type: 'success',
      message: 'Booking berhasil! Menunggu konfirmasi admin.'
    });

    setBookingModal(false);
    setSelectedRoom(null);
    setDuration('');
    setPaymentProof('');
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(price);
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-slate-800 mb-4">Kamar Tersedia</h1>
          <p className="text-xl text-slate-600">Pilih kamar yang sesuai dengan kebutuhan Anda</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {rooms.map((room, index) => (
            <motion.div
              key={room.id}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <div className="relative mb-4">
                  <img
                    src={room.photo}
                    alt={`Kamar ${room.number}`}
                    className="w-full h-48 object-cover rounded-xl"
                  />
                  <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-semibold ${
                    room.status === 'available' 
                      ? 'bg-emerald-100 text-emerald-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {room.status === 'available' ? 'Tersedia' : 'Terisi'}
                  </div>
                </div>

                <h3 className="text-2xl font-bold text-slate-800 mb-2">Kamar {room.number}</h3>
                <p className="text-3xl font-bold text-blue-600 mb-4">{formatPrice(room.price)}</p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-slate-600">
                    <Bed size={16} className="mr-2" />
                    <span>{room.size}</span>
                  </div>
                  <div className="flex items-center text-slate-600">
                    <MapPin size={16} className="mr-2" />
                    <span>Lantai {room.floor}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {room.facilities.slice(0, 3).map((facility, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                    >
                      {facility}
                    </span>
                  ))}
                  {room.facilities.length > 3 && (
                    <span className="px-2 py-1 bg-slate-100 text-slate-600 text-sm rounded-full">
                      +{room.facilities.length - 3} lainnya
                    </span>
                  )}
                </div>

                <Button
                  onClick={() => setSelectedRoom(room)}
                  variant="primary"
                  className="w-full"
                >
                  Lihat Detail
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Room Detail Modal */}
      <Modal
        isOpen={!!selectedRoom}
        onClose={() => setSelectedRoom(null)}
        title={`Kamar ${selectedRoom?.number}`}
        size="lg"
      >
        {selectedRoom && (
          <div className="space-y-6">
            <img
              src={selectedRoom.photo}
              alt={`Kamar ${selectedRoom.number}`}
              className="w-full h-64 object-cover rounded-xl"
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xl font-semibold mb-4">Detail Kamar</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Harga:</span>
                    <span className="font-semibold text-blue-600">{formatPrice(selectedRoom.price)}/bulan</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Ukuran:</span>
                    <span className="font-semibold">{selectedRoom.size}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Lantai:</span>
                    <span className="font-semibold">{selectedRoom.floor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Status:</span>
                    <span className={`font-semibold ${
                      selectedRoom.status === 'available' ? 'text-emerald-600' : 'text-red-600'
                    }`}>
                      {selectedRoom.status === 'available' ? 'Tersedia' : 'Terisi'}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-semibold mb-4">Fasilitas</h3>
                <div className="grid grid-cols-2 gap-2">
                  {selectedRoom.facilities.map((facility, idx) => (
                    <div key={idx} className="flex items-center text-slate-600">
                      <CheckCircle size={16} className="mr-2 text-emerald-600" />
                      <span className="text-sm">{facility}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">Deskripsi</h3>
              <p className="text-slate-600">{selectedRoom.description}</p>
            </div>

            {selectedRoom.status === 'available' && (
              <Button
                onClick={() => setBookingModal(true)}
                variant="primary"
                className="w-full"
                size="lg"
              >
                Booking Sekarang
              </Button>
            )}
          </div>
        )}
      </Modal>

      {/* Booking Modal */}
      <Modal
        isOpen={bookingModal}
        onClose={() => setBookingModal(false)}
        title="Booking Kamar"
        size="md"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Durasi Sewa (bulan)
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 bg-white/50 backdrop-blur"
            >
              <option value="">Pilih durasi</option>
              <option value="1">1 Bulan</option>
              <option value="3">3 Bulan</option>
              <option value="6">6 Bulan</option>
              <option value="12">12 Bulan</option>
            </select>
          </div>

          {duration && selectedRoom && (
            <div className="bg-blue-50 p-4 rounded-xl">
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Total Biaya:</span>
                <span className="text-2xl font-bold text-blue-600">
                  {formatPrice(selectedRoom.price * parseInt(duration))}
                </span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Upload Bukti Transfer *
            </label>
            <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                id="payment-proof"
              />
              <label htmlFor="payment-proof" className="cursor-pointer">
                <Upload size={48} className="mx-auto text-slate-400 mb-2" />
                <p className="text-slate-600">Klik untuk upload bukti transfer</p>
                {paymentProof && (
                  <p className="text-emerald-600 mt-2">✓ File berhasil diupload</p>
                )}
              </label>
            </div>
          </div>

          <div className="flex space-x-4">
            <Button
              variant="secondary"
              onClick={() => setBookingModal(false)}
              className="flex-1"
            >
              Batal
            </Button>
            <Button
              onClick={handleBooking}
              className="flex-1"
            >
              Konfirmasi Booking
            </Button>
          </div>
        </div>
      </Modal>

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
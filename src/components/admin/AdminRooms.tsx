import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Building, MapPin } from 'lucide-react';
import { Room } from '../../types';
import { DataStorage } from '../../utils/storage';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Alert } from '../ui/Alert';

export const AdminRooms: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [formData, setFormData] = useState({
    number: '',
    price: '',
    size: '',
    floor: '',
    status: 'available' as 'available' | 'occupied',
    facilities: [] as string[],
    photo: '',
    description: ''
  });
  const [alert, setAlert] = useState<{ show: boolean; type: 'success' | 'error'; message: string }>({
    show: false,
    type: 'success',
    message: ''
  });

  useEffect(() => {
    setRooms(DataStorage.getRooms());
  }, []);

  const facilityOptions = [
    'AC', 'WiFi', 'Lemari', 'Meja Kursi', 'Kamar Mandi Dalam', 
    'Kamar Mandi Luar', 'Balkon', 'Jendela Besar', 'Kipas Angin'
  ];

  const handleOpenModal = (room?: Room) => {
    if (room) {
      setEditingRoom(room);
      setFormData({
        number: room.number,
        price: room.price.toString(),
        size: room.size,
        floor: room.floor.toString(),
        status: room.status,
        facilities: room.facilities,
        photo: room.photo,
        description: room.description
      });
    } else {
      setEditingRoom(null);
      setFormData({
        number: '',
        price: '',
        size: '',
        floor: '',
        status: 'available',
        facilities: [],
        photo: '',
        description: ''
      });
    }
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.number || !formData.price || !formData.size || !formData.floor) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Mohon lengkapi semua field yang wajib diisi!'
      });
      return;
    }

    const roomData: Room = {
      id: editingRoom?.id || `room-${Date.now()}`,
      number: formData.number,
      price: parseInt(formData.price),
      size: formData.size,
      floor: parseInt(formData.floor),
      status: formData.status,
      facilities: formData.facilities,
      photo: formData.photo || 'https://images.pexels.com/photos/271618/pexels-photo-271618.jpeg?auto=compress&cs=tinysrgb&w=400',
      description: formData.description
    };

    let updatedRooms;
    if (editingRoom) {
      updatedRooms = rooms.map(room => room.id === editingRoom.id ? roomData : room);
    } else {
      updatedRooms = [...rooms, roomData];
    }

    setRooms(updatedRooms);
    DataStorage.saveRooms(updatedRooms);

    setAlert({
      show: true,
      type: 'success',
      message: `Kamar berhasil ${editingRoom ? 'diperbarui' : 'ditambahkan'}!`
    });

    setShowModal(false);
  };

  const handleDelete = (roomId: string) => {
    if (window.confirm('Yakin ingin menghapus kamar ini?')) {
      const updatedRooms = rooms.filter(room => room.id !== roomId);
      setRooms(updatedRooms);
      DataStorage.saveRooms(updatedRooms);

      setAlert({
        show: true,
        type: 'success',
        message: 'Kamar berhasil dihapus!'
      });
    }
  };

  const handleFacilityToggle = (facility: string) => {
    setFormData(prev => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter(f => f !== facility)
        : [...prev.facilities, facility]
    }));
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
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-4xl font-bold text-slate-800 mb-2">Kelola Kamar</h1>
            <p className="text-xl text-slate-600">Manajemen kamar kos</p>
          </div>
          <Button
            onClick={() => handleOpenModal()}
            className="flex items-center space-x-2"
            size="lg"
          >
            <Plus size={20} />
            <span>Tambah Kamar</span>
          </Button>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                <p className="text-2xl font-bold text-blue-600 mb-4">{formatPrice(room.price)}</p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-slate-600">
                    <Building size={16} className="mr-2" />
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
                      +{room.facilities.length - 3}
                    </span>
                  )}
                </div>

                <div className="flex space-x-2">
                  <Button
                    onClick={() => handleOpenModal(room)}
                    variant="secondary"
                    size="sm"
                    className="flex items-center space-x-1 flex-1"
                  >
                    <Edit size={16} />
                    <span>Edit</span>
                  </Button>
                  <Button
                    onClick={() => handleDelete(room.id)}
                    variant="danger"
                    size="sm"
                    className="flex items-center space-x-1 flex-1"
                  >
                    <Trash2 size={16} />
                    <span>Hapus</span>
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Room Form Modal */}
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title={editingRoom ? 'Edit Kamar' : 'Tambah Kamar Baru'}
          size="lg"
        >
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Nomor Kamar *
                </label>
                <input
                  type="text"
                  value={formData.number}
                  onChange={(e) => setFormData(prev => ({ ...prev, number: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  placeholder="A101"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Harga per Bulan *
                </label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  placeholder="800000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Ukuran Kamar *
                </label>
                <input
                  type="text"
                  value={formData.size}
                  onChange={(e) => setFormData(prev => ({ ...prev, size: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  placeholder="3x4 meter"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Lantai *
                </label>
                <input
                  type="number"
                  value={formData.floor}
                  onChange={(e) => setFormData(prev => ({ ...prev, floor: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  placeholder="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as 'available' | 'occupied' }))}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                >
                  <option value="available">Tersedia</option>
                  <option value="occupied">Terisi</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  URL Foto
                </label>
                <input
                  type="url"
                  value={formData.photo}
                  onChange={(e) => setFormData(prev => ({ ...prev, photo: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Fasilitas
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {facilityOptions.map(facility => (
                  <label key={facility} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.facilities.includes(facility)}
                      onChange={() => handleFacilityToggle(facility)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-slate-700">{facility}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Deskripsi
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                rows={3}
                placeholder="Deskripsi kamar..."
              />
            </div>

            <div className="flex space-x-4">
              <Button
                variant="secondary"
                onClick={() => setShowModal(false)}
                className="flex-1"
              >
                Batal
              </Button>
              <Button
                onClick={handleSave}
                className="flex-1"
              >
                {editingRoom ? 'Update' : 'Simpan'}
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
    </div>
  );
};
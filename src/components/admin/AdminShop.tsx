import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Package } from 'lucide-react';
import { Product } from '../../types';
import { DataStorage } from '../../utils/storage';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Alert } from '../ui/Alert';

export const AdminShop: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    stock: '',
    description: '',
    photo: '',
    category: 'makanan'
  });
  const [alert, setAlert] = useState<{ show: boolean; type: 'success' | 'error'; message: string }>({
    show: false,
    type: 'success',
    message: ''
  });

  useEffect(() => {
    setProducts(DataStorage.getProducts());
  }, []);

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        price: product.price.toString(),
        stock: product.stock.toString(),
        description: product.description,
        photo: product.photo,
        category: product.category
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        price: '',
        stock: '',
        description: '',
        photo: '',
        category: 'makanan'
      });
    }
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.price || !formData.stock) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Mohon lengkapi semua field yang wajib diisi!'
      });
      return;
    }

    const productData: Product = {
      id: editingProduct?.id || `product-${Date.now()}`,
      name: formData.name,
      price: parseInt(formData.price),
      stock: parseInt(formData.stock),
      description: formData.description,
      photo: formData.photo || 'https://images.pexels.com/photos/1640774/pexels-photo-1640774.jpeg?auto=compress&cs=tinysrgb&w=300',
      category: formData.category
    };

    let updatedProducts;
    if (editingProduct) {
      updatedProducts = products.map(product => 
        product.id === editingProduct.id ? productData : product
      );
    } else {
      updatedProducts = [...products, productData];
    }

    setProducts(updatedProducts);
    DataStorage.saveProducts(updatedProducts);

    setAlert({
      show: true,
      type: 'success',
      message: `Produk berhasil ${editingProduct ? 'diperbarui' : 'ditambahkan'}!`
    });

    setShowModal(false);
  };

  const handleDelete = (productId: string) => {
    if (window.confirm('Yakin ingin menghapus produk ini?')) {
      const updatedProducts = products.filter(product => product.id !== productId);
      setProducts(updatedProducts);
      DataStorage.saveProducts(updatedProducts);

      setAlert({
        show: true,
        type: 'success',
        message: 'Produk berhasil dihapus!'
      });
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(price);
  };

  const categories = ['makanan', 'minuman'];

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-4xl font-bold text-slate-800 mb-2">Kelola Shop</h1>
            <p className="text-xl text-slate-600">Manajemen produk makanan dan minuman</p>
          </div>
          <Button
            onClick={() => handleOpenModal()}
            className="flex items-center space-x-2"
            size="lg"
          >
            <Plus size={20} />
            <span>Tambah Produk</span>
          </Button>
        </motion.div>

        {/* Category Tabs */}
        <div className="flex space-x-4 mb-8">
          <div className="bg-white/70 backdrop-blur-lg rounded-2xl p-4 shadow-lg border border-white/20">
            <div className="flex space-x-2">
              {categories.map(category => {
                const count = products.filter(p => p.category === category).length;
                return (
                  <div key={category} className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full">
                    <span className="capitalize">{category}: {count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <img
                  src={product.photo}
                  alt={product.name}
                  className="w-full h-48 object-cover rounded-xl mb-4"
                />
                
                <div className="mb-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    product.category === 'makanan' 
                      ? 'bg-orange-100 text-orange-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {product.category}
                  </span>
                </div>
                
                <h3 className="text-xl font-bold text-slate-800 mb-2">{product.name}</h3>
                <p className="text-slate-600 text-sm mb-3">{product.description}</p>
                <p className="text-2xl font-bold text-blue-600 mb-2">{formatPrice(product.price)}</p>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <Package size={16} className="text-slate-500" />
                    <span className="text-sm text-slate-600">Stok: {product.stock}</span>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    product.stock > 10 
                      ? 'bg-emerald-100 text-emerald-800' 
                      : product.stock > 0
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {product.stock > 10 ? 'Stok Banyak' : product.stock > 0 ? 'Stok Sedikit' : 'Habis'}
                  </span>
                </div>

                <div className="flex space-x-2">
                  <Button
                    onClick={() => handleOpenModal(product)}
                    variant="secondary"
                    size="sm"
                    className="flex items-center space-x-1 flex-1"
                  >
                    <Edit size={16} />
                    <span>Edit</span>
                  </Button>
                  <Button
                    onClick={() => handleDelete(product.id)}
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

        {/* Product Form Modal */}
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title={editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
          size="md"
        >
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Nama Produk *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                placeholder="Nasi Gudeg"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Harga *
                </label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  placeholder="15000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Stok *
                </label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  placeholder="50"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Kategori
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              >
                <option value="makanan">Makanan</option>
                <option value="minuman">Minuman</option>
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

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Deskripsi
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                rows={3}
                placeholder="Deskripsi produk..."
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
                {editingProduct ? 'Update' : 'Simpan'}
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
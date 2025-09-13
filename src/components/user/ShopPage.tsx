import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Plus, Minus, Upload } from 'lucide-react';
import { Product, CartItem, Order, Rental } from '../../types';
import { DataStorage } from '../../utils/storage';
import { AuthService } from '../../utils/auth';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Alert } from '../ui/Alert';

export const ShopPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [checkoutModal, setCheckoutModal] = useState(false);
  const [orderForm, setOrderForm] = useState({
    customerName: '',
    customerAddress: '',
    paymentMethod: 'transfer',
    paymentProof: '',
    deliveryType: 'room' as 'room' | 'takeaway',
    roomNumber: ''
  });
  const [alert, setAlert] = useState<{ show: boolean; type: 'success' | 'error'; message: string }>({
    show: false,
    type: 'success',
    message: ''
  });

  useEffect(() => {
    setProducts(DataStorage.getProducts());
  }, []);

  const addToCart = (product: Product) => {
    const existingItem = cart.find(item => item.product.id === product.id);
    if (existingItem) {
      setCart(cart.map(item =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId: string) => {
    const existingItem = cart.find(item => item.product.id === productId);
    if (existingItem && existingItem.quantity > 1) {
      setCart(cart.map(item =>
        item.product.id === productId
          ? { ...item, quantity: item.quantity - 1 }
          : item
      ));
    } else {
      setCart(cart.filter(item => item.product.id !== productId));
    }
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  const getCartItemCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setOrderForm(prev => ({ ...prev, paymentProof: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const checkIfUserHasRoom = () => {
    const user = AuthService.getCurrentUser();
    if (!user) return false;
    
    const rentals = DataStorage.getRentals();
    const userRental = rentals.find(rental => 
      rental.userId === user.id && rental.status === 'active'
    );
    return userRental;
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;

    if (!orderForm.paymentProof) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Mohon upload bukti transfer!'
      });
      return;
    }

    const user = AuthService.getCurrentUser();
    if (!user) return;

    const userRental = checkIfUserHasRoom();
    const deliveryType = userRental ? 'room' : 'takeaway';
    const roomNumber = userRental ? DataStorage.getRooms().find(r => r.id === userRental.roomId)?.number : '';

    const order: Order = {
      id: `order-${Date.now()}`,
      userId: user.id,
      items: cart,
      total: getCartTotal(),
      customerName: orderForm.customerName || user.name,
      customerAddress: orderForm.customerAddress || 'Alamat tidak disebutkan',
      paymentMethod: orderForm.paymentMethod,
      paymentProof: orderForm.paymentProof,
      deliveryType,
      roomNumber,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    // Save order
    const orders = DataStorage.getOrders();
    orders.push(order);
    DataStorage.saveOrders(orders);

    // Create notification for admin
    const notifications = DataStorage.getNotifications();
    const itemNames = cart.map(item => item.product.name).join(', ');
    const deliveryInfo = deliveryType === 'room' ? `kamar ${roomNumber}` : 'Take Away';
    
    notifications.push({
      id: `notif-${Date.now()}`,
      type: 'order',
      userId: user.id,
      userName: user.name,
      message: `${user.name} memesan ${itemNames} - ${deliveryInfo}`,
      isRead: false,
      createdAt: new Date().toISOString(),
      data: { orderId: order.id, deliveryType, roomNumber }
    });
    DataStorage.saveNotifications(notifications);

    setAlert({
      show: true,
      type: 'success',
      message: 'Pesanan berhasil dibuat! Menunggu konfirmasi.'
    });

    // Clear cart and form
    setCart([]);
    setOrderForm({
      customerName: '',
      customerAddress: '',
      paymentMethod: 'transfer',
      paymentProof: '',
      deliveryType: 'room',
      roomNumber: ''
    });
    setCheckoutModal(false);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(price);
  };

  const categories = ['makanan', 'minuman'];
  const [selectedCategory, setSelectedCategory] = useState('');

  const filteredProducts = selectedCategory 
    ? products.filter(p => p.category === selectedCategory)
    : products;

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-4xl font-bold text-slate-800 mb-2">Shop</h1>
            <p className="text-xl text-slate-600">Pesan makanan dan minuman favorit Anda</p>
          </div>
          
          {cart.length > 0 && (
            <Button
              onClick={() => setCheckoutModal(true)}
              className="flex items-center space-x-2"
              size="lg"
            >
              <ShoppingCart size={20} />
              <span>Cart ({getCartItemCount()})</span>
              <span>{formatPrice(getCartTotal())}</span>
            </Button>
          )}
        </motion.div>

        {/* Category Filter */}
        <div className="flex space-x-4 mb-8">
          <Button
            onClick={() => setSelectedCategory('')}
            variant={selectedCategory === '' ? 'primary' : 'secondary'}
          >
            Semua
          </Button>
          {categories.map(category => (
            <Button
              key={category}
              onClick={() => setSelectedCategory(category)}
              variant={selectedCategory === category ? 'primary' : 'secondary'}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product, index) => {
            const cartItem = cart.find(item => item.product.id === product.id);
            
            return (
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
                  
                  <h3 className="text-xl font-bold text-slate-800 mb-2">{product.name}</h3>
                  <p className="text-slate-600 text-sm mb-3">{product.description}</p>
                  <p className="text-2xl font-bold text-blue-600 mb-4">{formatPrice(product.price)}</p>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">Stok: {product.stock}</span>
                    
                    {cartItem ? (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => removeFromCart(product.id)}
                          className="w-8 h-8 bg-red-100 text-red-600 rounded-full flex items-center justify-center hover:bg-red-200"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="font-semibold">{cartItem.quantity}</span>
                        <button
                          onClick={() => addToCart(product)}
                          className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center hover:bg-emerald-200"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    ) : (
                      <Button
                        onClick={() => addToCart(product)}
                        size="sm"
                        disabled={product.stock === 0}
                      >
                        <Plus size={16} />
                      </Button>
                    )}
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Checkout Modal */}
      <Modal
        isOpen={checkoutModal}
        onClose={() => setCheckoutModal(false)}
        title="Checkout"
        size="lg"
      >
        <div className="space-y-6">
          {/* Cart Summary */}
          <div>
            <h3 className="text-xl font-semibold mb-4">Ringkasan Pesanan</h3>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {cart.map(item => (
                <div key={item.product.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                  <div>
                    <h4 className="font-semibold">{item.product.name}</h4>
                    <p className="text-sm text-slate-600">{formatPrice(item.product.price)} x {item.quantity}</p>
                  </div>
                  <p className="font-semibold text-blue-600">
                    {formatPrice(item.product.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
            <div className="border-t pt-3 mt-3">
              <div className="flex justify-between items-center">
                <span className="text-xl font-semibold">Total:</span>
                <span className="text-2xl font-bold text-blue-600">{formatPrice(getCartTotal())}</span>
              </div>
            </div>
          </div>

          {/* Order Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Nama Pemesan
              </label>
              <input
                type="text"
                value={orderForm.customerName}
                onChange={(e) => setOrderForm(prev => ({ ...prev, customerName: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 bg-white/50 backdrop-blur"
                placeholder="Nama lengkap"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Metode Pembayaran
              </label>
              <select
                value={orderForm.paymentMethod}
                onChange={(e) => setOrderForm(prev => ({ ...prev, paymentMethod: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 bg-white/50 backdrop-blur"
              >
                <option value="transfer">Transfer Bank</option>
                <option value="dana">DANA</option>
                <option value="gopay">GoPay</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Catatan/Alamat
            </label>
            <textarea
              value={orderForm.customerAddress}
              onChange={(e) => setOrderForm(prev => ({ ...prev, customerAddress: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 bg-white/50 backdrop-blur"
              rows={3}
              placeholder="Alamat atau catatan khusus"
            />
          </div>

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
                id="order-payment-proof"
              />
              <label htmlFor="order-payment-proof" className="cursor-pointer">
                <Upload size={48} className="mx-auto text-slate-400 mb-2" />
                <p className="text-slate-600">Klik untuk upload bukti transfer</p>
                {orderForm.paymentProof && (
                  <p className="text-emerald-600 mt-2">✓ File berhasil diupload</p>
                )}
              </label>
            </div>
          </div>

          <div className="flex space-x-4">
            <Button
              variant="secondary"
              onClick={() => setCheckoutModal(false)}
              className="flex-1"
            >
              Batal
            </Button>
            <Button
              onClick={handleCheckout}
              className="flex-1"
            >
              Konfirmasi Pesanan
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
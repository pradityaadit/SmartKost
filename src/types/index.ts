export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  phone: string;
  photo: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface Room {
  id: string;
  number: string;
  price: number;
  size: string;
  floor: number;
  status: 'available' | 'occupied';
  facilities: string[];
  photo: string;
  description: string;
}

export interface Rental {
  id: string;
  userId: string;
  roomId: string;
  startDate: string;
  endDate: string;
  duration: string;
  totalPrice: number;
  status: 'pending' | 'waiting_confirmation' | 'active' | 'rejected' | 'expired';
  paymentProof: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  description: string;
  photo: string;
  category: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  customerName: string;
  customerAddress: string;
  paymentMethod: string;
  paymentProof: string;
  deliveryType: 'room' | 'takeaway';
  roomNumber?: string;
  status: 'pending' | 'waiting_confirmation' | 'completed' | 'rejected';
  createdAt: string;
}

export interface Notification {
  id: string;
  type: 'booking' | 'payment' | 'order';
  userId: string;
  userName: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  data: any;
}
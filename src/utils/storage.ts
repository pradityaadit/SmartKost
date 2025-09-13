import { User, Room, Rental, Product, Order, Notification } from '../types';

// Data storage utilities
export class DataStorage {
  static getUsers(): User[] {
    const stored = localStorage.getItem('users');
    if (stored) return JSON.parse(stored);
    
    // Import initial data from JSON
    import('../data/users.json').then(data => {
      localStorage.setItem('users', JSON.stringify(data.default));
    });
    return [];
  }

  static getRooms(): Room[] {
    const stored = localStorage.getItem('rooms');
    if (stored) return JSON.parse(stored);
    
    import('../data/rooms.json').then(data => {
      localStorage.setItem('rooms', JSON.stringify(data.default));
    });
    return [];
  }

  static getRentals(): Rental[] {
    const stored = localStorage.getItem('rentals');
    if (stored) return JSON.parse(stored);
    
    import('../data/rentals.json').then(data => {
      localStorage.setItem('rentals', JSON.stringify(data.default));
    });
    return [];
  }

  static getProducts(): Product[] {
    const stored = localStorage.getItem('products');
    if (stored) return JSON.parse(stored);
    
    import('../data/shop.json').then(data => {
      localStorage.setItem('products', JSON.stringify(data.default));
    });
    return [];
  }

  static getOrders(): Order[] {
    const stored = localStorage.getItem('orders');
    if (stored) return JSON.parse(stored);
    
    import('../data/checkout.json').then(data => {
      localStorage.setItem('orders', JSON.stringify(data.default));
    });
    return [];
  }

  static getNotifications(): Notification[] {
    const stored = localStorage.getItem('notifications');
    if (stored) return JSON.parse(stored);
    
    import('../data/notifications.json').then(data => {
      localStorage.setItem('notifications', JSON.stringify(data.default));
    });
    return [];
  }

  static saveUsers(users: User[]): void {
    localStorage.setItem('users', JSON.stringify(users));
  }

  static saveRooms(rooms: Room[]): void {
    localStorage.setItem('rooms', JSON.stringify(rooms));
  }

  static saveRentals(rentals: Rental[]): void {
    localStorage.setItem('rentals', JSON.stringify(rentals));
  }

  static saveProducts(products: Product[]): void {
    localStorage.setItem('products', JSON.stringify(products));
  }

  static saveOrders(orders: Order[]): void {
    localStorage.setItem('orders', JSON.stringify(orders));
  }

  static saveNotifications(notifications: Notification[]): void {
    localStorage.setItem('notifications', JSON.stringify(notifications));
  }
}
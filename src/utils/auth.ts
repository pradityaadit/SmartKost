import { User } from '../types';
import { DataStorage } from './storage';

export class AuthService {
  static getCurrentUser(): User | null {
    const stored = localStorage.getItem('currentUser');
    return stored ? JSON.parse(stored) : null;
  }

  static setCurrentUser(user: User): void {
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  static logout(): void {
    localStorage.removeItem('currentUser');
  }

  static async login(email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
    const users = DataStorage.getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
      this.setCurrentUser(user);
      return { success: true, user };
    }
    
    return { success: false, error: 'Email atau password salah' };
  }

  static async register(userData: Omit<User, 'id' | 'createdAt'>): Promise<{ success: boolean; user?: User; error?: string }> {
    const users = DataStorage.getUsers();
    
    // Check if email exists
    if (users.find(u => u.email === userData.email)) {
      return { success: false, error: 'Email sudah terdaftar' };
    }

    const newUser: User = {
      ...userData,
      id: `user-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    DataStorage.saveUsers(users);
    
    this.setCurrentUser(newUser);
    return { success: true, user: newUser };
  }

  static isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  static isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'admin';
  }
}
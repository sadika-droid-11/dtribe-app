import { Platform } from 'react-native';

// Toast types
export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

// Since we're not using zustand, we'll create a simple event-based system
class ToastManager {
  private listeners: ((toasts: Toast[]) => void)[] = [];
  private toasts: Toast[] = [];

  getToasts(): Toast[] {
    return [...this.toasts];
  }

  addToast(toast: Omit<Toast, 'id'>): void {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast = { ...toast, id };
    
    this.toasts = [...this.toasts, newToast];
    this.notifyListeners();
    
    // Auto remove toast after duration
    const duration = toast.duration || 3000;
    setTimeout(() => {
      this.removeToast(id);
    }, duration);
  }

  removeToast(id: string): void {
    this.toasts = this.toasts.filter(toast => toast.id !== id);
    this.notifyListeners();
  }

  clearToasts(): void {
    this.toasts = [];
    this.notifyListeners();
  }

  subscribe(callback: (toasts: Toast[]) => void): () => void {
    this.listeners.push(callback);
    callback(this.toasts); // Immediately give current state
    
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.toasts));
  }
}

// Singleton instance
export const toastManager = new ToastManager();

// Helper function to show toast
export const showToast = (toast: Omit<Toast, 'id'>) => {
  // For web, use browser's native toast if available
  if (Platform.OS === 'web') {
    // Use browser's notification API if available
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(toast.message);
    } else {
      // Fallback to alert for web
      alert(toast.message);
    }
  } else {
    // For native platforms, use our custom toast system
    toastManager.addToast(toast);
  }
};

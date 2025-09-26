import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
  timeoutMs?: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  toasts = signal<ToastItem[]>([]);

  show(message: string, type: ToastType = 'info', timeoutMs = 3000) {
    const id = this.nextId++;
    const toast: ToastItem = { id, message, type, timeoutMs };
    this.toasts.update(list => [...list, toast]);
    if (timeoutMs && timeoutMs > 0) {
      setTimeout(() => this.dismiss(id), timeoutMs);
    }
  }

  success(message: string, timeoutMs = 3000) { this.show(message, 'success', timeoutMs); }
  error(message: string, timeoutMs = 4000) { this.show(message, 'error', timeoutMs); }
  info(message: string, timeoutMs = 3000) { this.show(message, 'info', timeoutMs); }
  warning(message: string, timeoutMs = 3000) { this.show(message, 'warning', timeoutMs); }

  dismiss(id: number) {
    this.toasts.update(list => list.filter(t => t.id !== id));
  }
}



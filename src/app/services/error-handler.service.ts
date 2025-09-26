import { Injectable, ErrorHandler, inject } from '@angular/core';
import { ToastService } from './toast.service';

@Injectable({
  providedIn: 'root'
})
export class GlobalErrorHandlerService implements ErrorHandler {
  private toast = inject(ToastService);

  handleError(error: any): void {
    console.error('Erreur globale:', error);
    if (error?.error?.message) {
      this.toast.error(error.error.message);
    } else if (error?.message) {
      this.toast.error(error.message);
    } else {
      this.toast.error('Une erreur inattendue s\'est produite');
    }
  }
}

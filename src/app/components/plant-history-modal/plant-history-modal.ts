import { Component, Input, Output, EventEmitter, inject, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Plant } from '../../models/plant.interface';
import { WateringService, WateringEvent } from '../../services/watering.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-plant-history-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './plant-history-modal.html'
})
export class PlantHistoryModalComponent implements OnChanges {
  @Input() plant: Plant | null = null;
  @Input() isOpen = false;
  @Output() closed = new EventEmitter<void>();

  private watering = inject(WateringService);
  private toast = inject(ToastService);

  historyLoading = false;
  plantHistory: WateringEvent[] = [];

  ngOnChanges() {
    if (this.isOpen && this.plant) {
      this.loadHistory();
    }
  }

  private loadHistory() {
    if (!this.plant) return;
    
    this.historyLoading = true;
    this.watering.getPlantHistory(this.plant.id).subscribe({
      next: (events) => {
        this.plantHistory = events;
        this.historyLoading = false;
      },
      error: (err) => {
        console.log(err);
        this.toast.error('Impossible de charger l\'historique');
        this.historyLoading = false;
      }
    });
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getWaterAmount(plantId: number): number {
    return this.plant?.waterAmount || 0;
  }

  close() {
    this.closed.emit();
  }
}

import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Plant } from '../../models/plant.interface';
import { WateringService } from '../../services/watering.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-plant-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './plant-card.html'
})
export class PlantCardComponent {
  @Input() plant!: Plant;
  @Output() historyRequested = new EventEmitter<Plant>();
  @Output() plantWatered = new EventEmitter<Plant>();

  private watering = inject(WateringService);
  private toast = inject(ToastService);

  private normalizeToStartOfDay(date: Date): Date {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  getNextWateringDate(plant: Plant): Date | null {
    const baseDateStr = plant.lastWateredAt || plant.purchaseDate;
    if (!baseDateStr || plant?.wateringFrequency == null) return null;
    const lastDate = new Date(baseDateStr);
    const lastStart = this.normalizeToStartOfDay(lastDate);
    const next = new Date(lastStart.getTime());
    next.setDate(lastStart.getDate() + Number(plant.wateringFrequency));
    return next;
  }

  isWateringDue(plant: Plant): boolean {
    const next = this.getNextWateringDate(plant);
    if (!next) return false;
    const todayStart = this.normalizeToStartOfDay(new Date());
    return this.normalizeToStartOfDay(next).getTime() <= todayStart.getTime();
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

  water(plant: Plant) {
    this.watering.waterPlant(plant.id).subscribe({
      next: () => {
        const nowIso = new Date().toISOString();
        const updatedPlant = { ...plant, lastWateredAt: nowIso };
        this.plantWatered.emit(updatedPlant);
        this.toast.success('Plante arrosée');
      },
      error: (err) => {
        console.log(err);
        this.toast.error('Échec de l\'arrosage');
      }
    });
  }

  openHistory() {
    this.historyRequested.emit(this.plant);
  }
}

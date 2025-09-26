import { Component, Input, OnInit, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Plant } from '../../models/plant.interface';
import { WateringService, WateringEvent } from '../../services/watering.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-global-history',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './global-history.html'
})
export class GlobalHistoryComponent implements OnInit {
  @Input() plants: Plant[] = [];

  private watering = inject(WateringService);
  private toast = inject(ToastService);
 
  allHistory: WateringEvent[] = [];


ngOnInit(): void {
  this.loadAllHistory()
}



  loadAllHistory() {
    this.watering.getAllHistory().subscribe({
      next: (events) => this.allHistory = events,
      error: (err) => {
        console.log(err);
        this.toast.error('Impossible de charger l\'historique global');
      }
    });
  }

  getPlantName(id: number): string | undefined {
    const plant = this.plants.find(p => p.id === id);
    return plant?.name;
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
    const plant = this.plants.find(p => p.id === plantId);
    return plant?.waterAmount || 0;
  }
}

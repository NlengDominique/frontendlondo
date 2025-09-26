import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlantService } from '../../services/plant.service';
import { Plant } from '../../models/plant.interface';
import { PlantCardComponent } from '../plant-card/plant-card';
import { AddPlantModalComponent } from '../add-plant-modal/add-plant-modal';
import { PlantHistoryModalComponent } from '../plant-history-modal/plant-history-modal';
import { GlobalHistoryComponent } from '../global-history/global-history';

@Component({
  selector: 'app-plant-list',
  standalone: true,
  imports: [CommonModule, PlantCardComponent, AddPlantModalComponent, PlantHistoryModalComponent, GlobalHistoryComponent],
  templateUrl: './plant-list.html',
})
export class PlantListComponent implements OnInit {
  private plantService = inject(PlantService);

  plants: Plant[] = [];
  loading = true;
  error: string | null = null;
  showAddModal = false;
  showHistoryModal = false;
  selectedPlant: Plant | null = null;

  ngOnInit(): void {
    this.refresh();
  }

  openAddModal() {
    this.showAddModal = true;
  }

  closeAddModal() {
    this.showAddModal = false;
  }

  onPlantAdded() {
    this.refresh();
  }

  onHistoryRequested(plant: Plant) {
    this.selectedPlant = plant;
    this.showHistoryModal = true;
  }

  onHistoryModalClosed() {
    this.showHistoryModal = false;
    this.selectedPlant = null;
  }

  onPlantWatered(updatedPlant: Plant) {
    this.plants = this.plants.map(p => p.id === updatedPlant.id ? updatedPlant : p);
  }

  refresh(): void {
    this.loading = true;
    this.plantService.getPlants().subscribe({
      next: (data) => {
        this.plants = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = "Impossible de récupérer les plantes.";
        console.log(err);
        this.loading = false;
      }
    });
  }
}
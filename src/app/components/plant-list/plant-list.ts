import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlantService } from '../../services/plant.service';
import { Plant } from '../../models/plant.interface';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { CloudinaryService } from '../../services/cloudinary.service';
import { ToastService } from '../../services/toast.service';
import { WateringService, WateringEvent } from '../../services/watering.service';


@Component({
  selector: 'app-plant-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './plant-list.html',
})
export class PlantListComponent implements OnInit {
  private plantService = inject(PlantService);
  private cloudinary = inject(CloudinaryService);
  private toast = inject(ToastService);
  private watering = inject(WateringService);

  plants: Plant[] = [];
  loading = true;
  error: string | null = null;
  showAddModal = false;
  isSubmitting = false;
  imageFile: File | null = null;
  imagePreview: string | null = null;

  addForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(2)]),
    species: new FormControl('', []),
    purchaseDate: new FormControl('', [Validators.required]),
    waterAmount: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    wateringFrequency: new FormControl<number | null>(null, [Validators.required, Validators.min(0)])
  })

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

  water(plant: Plant){
    this.watering.waterPlant(plant.id).subscribe({
      next: (updated) => {
        // Le backend d'arrosage ne renvoie peut-être pas la plante, on met à jour lastWateredAt localement
        const nowIso = new Date().toISOString();
        this.plants = this.plants.map(p => p.id === plant.id ? { ...p, lastWateredAt: nowIso } : p);
        this.toast.success('Plante arrosée');
      },
      error: (err) => {
        console.log(err);
        this.toast.error('Échec de l\'arrosage');
      }
    })
  }

  // Historique
  showHistoryModal = false;
  historyLoading = false;
  selectedPlant: Plant | null = null;
  plantHistory: WateringEvent[] = [];

  openPlantHistory(plant: Plant){
    this.selectedPlant = plant;
    this.showHistoryModal = true;
    this.historyLoading = true;
    this.watering.getPlantHistory(plant.id).subscribe({
      next: (events) => {
        this.plantHistory = events;
        this.historyLoading = false;
      },
      error: (err) => {
        console.log(err);
        this.toast.error('Impossible de charger l\'historique');
        this.historyLoading = false;
      }
    })
  }

  closeHistoryModal(){
    this.showHistoryModal = false;
    this.selectedPlant = null;
    this.plantHistory = [];
  }

  // Historique global
  allHistory: WateringEvent[] = [];
  loadAllHistory(){
    this.watering.getAllHistory().subscribe({
      next: (events) => this.allHistory = events,
      error: (err) => {
        console.log(err);
        this.toast.error('Impossible de charger l\'historique global');
      }
    })
  }

  openAddModal(){
    this.showAddModal = true;
  }

  closeAddModal(){
    this.showAddModal = false;
    this.isSubmitting = false;
    this.error = null;
    this.imageFile = null;
    this.imagePreview = null;
    this.addForm.reset();
  }

  onFileChange(event: Event){
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files[0];
    if(file){
      this.imageFile = file;
      const reader = new FileReader();
      reader.onload = () => { this.imagePreview = reader.result as string; };
      reader.readAsDataURL(file);
    }
  }

  submitAdd(){
    if(this.addForm.invalid) return;
    this.isSubmitting = true;
    const create = (imageUrl?: string) => {
      const payload: Partial<Plant> = {
        ...(this.addForm.value as any),
        imageUrl: imageUrl || undefined
      };
      this.plantService.createPlant(payload).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.closeAddModal();
          this.refresh();
          this.toast.success('Plante ajoutée avec succès');
        },
        error: (err) => {
          this.isSubmitting = false;
          this.error = err?.error?.message || 'Erreur lors de la création.';
          console.log(err);
          this.toast.error(this.error || '');
        }
      })
    }
    if(this.imageFile){
      this.cloudinary.uploadImage(this.imageFile).subscribe({
        next: (url) => create(url),
        error: (err) => {
          this.isSubmitting = false;
          this.error = 'Échec de l\'upload de l\'image.';
          console.log(err);
          this.toast.error(this.error || '');
        }
      })
    } else {
      create();
    }
  }

  ngOnInit(): void {
    this.refresh();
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
        console.log(err)
        this.loading = false;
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

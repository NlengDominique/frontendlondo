import { Component, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { CloudinaryService } from '../../services/cloudinary.service';
import { PlantService } from '../../services/plant.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-add-plant-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-plant-modal.html'
})
export class AddPlantModalComponent {
  @Output() plantAdded = new EventEmitter<void>();
  @Output() modalClosed = new EventEmitter<void>();

  private cloudinary = inject(CloudinaryService);
  private plantService = inject(PlantService);
  private toast = inject(ToastService);

  isSubmitting = false;
  imageFile: File | null = null;
  imagePreview: string | null = null;

  addForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(2)]),
    species: new FormControl('', []),
    purchaseDate: new FormControl('', [Validators.required]),
    waterAmount: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    wateringFrequency: new FormControl<number | null>(null, [Validators.required, Validators.min(1)])
  });

  get f() {
    return this.addForm.controls;
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files[0];
    if (file) {
      this.imageFile = file;
      const reader = new FileReader();
      reader.onload = () => { this.imagePreview = reader.result as string; };
      reader.readAsDataURL(file);
    }
  }

  submit() {
    if (this.addForm.invalid) return;
    this.isSubmitting = true;

    const create = (imageUrl?: string) => {
      const payload = {
        ...(this.addForm.value as any),
        imageUrl: imageUrl || undefined
      };
      this.plantService.createPlant(payload).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.close();
          this.plantAdded.emit();
          this.toast.success('Plante ajoutée avec succès');
        },
        error: (err) => {
          this.isSubmitting = false;
          this.toast.error(err?.error?.message || 'Erreur lors de la création.');
        }
      });
    };

    if (this.imageFile) {
      this.cloudinary.uploadImage(this.imageFile).subscribe({
        next: (url) => create(url),
        error: (err) => {
          this.isSubmitting = false;
          this.toast.error('Échec de l\'upload de l\'image.');
        }
      });
    } else {
      create();
    }
  }

  close() {
    this.modalClosed.emit();
    this.reset();
  }

  private reset() {
    this.isSubmitting = false;
    this.imageFile = null;
    this.imagePreview = null;
    this.addForm.reset();
  }
}

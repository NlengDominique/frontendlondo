import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CloudinaryService } from '../../services/cloudinary.service';
import { PlantService } from '../../services/plant.service';

@Component({
  selector: 'app-plant',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './plant.html',
  styleUrl: './plant.css'
})
export class Plant {

  private cloudinary = inject(CloudinaryService)
  private plantService = inject(PlantService)
  private router = inject(Router)

  isSubmitting = false
  errorMessage = ''
  imageFile: File | null = null
  imageUrl: string | null = null

  form = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(2)]),
    species: new FormControl('', []),
    purchaseDate: new FormControl('', [Validators.required]),
    waterAmount: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    wateringFrequency: new FormControl<number | null>(null, [Validators.required, Validators.min(0)])
  })

  get f(){
    return this.form.controls
  }

  onFileChange(event: Event){
    const input = event.target as HTMLInputElement
    const file = input.files && input.files[0]
    if(file){
      this.imageFile = file
    }
  }

  submit(){
    if(this.form.invalid) return
    this.isSubmitting = true
    this.errorMessage = ''

    const create = (imageUrl?: string) => {
      const payload = {
        ...this.form.value,
        imageUrl: imageUrl || null
      }
      this.plantService.createPlant(payload as any).subscribe({
        next: () => {
          this.isSubmitting = false
          this.router.navigate(['/home'])
        },
        error: (err) => {
          this.isSubmitting = false
          this.errorMessage = err?.error?.message || 'Erreur lors de la création.'
          console.log(err)
        }
      })
    }

    if(this.imageFile){
      this.cloudinary.uploadImage(this.imageFile).subscribe({
        next: (url) => create(url),
        error: (err) => {
          this.isSubmitting = false
          this.errorMessage = 'Échec de l\'upload de l\'image.'
          console.log(err)
        }
      })
    } else {
      create()
    }
  }
}

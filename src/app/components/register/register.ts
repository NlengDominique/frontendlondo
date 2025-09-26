import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {FormGroup, FormControl, ReactiveFormsModule,Validators} from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { RegisterRequest } from '../../models/auth.interface';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterLink,ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register { 

  private authService = inject(AuthService)
  private router = inject(Router)

  isSubmitting = false
  errorMessage = ''

  registerForm = new FormGroup({
    name: new FormControl('',[Validators.required,Validators.min(3)]),
    email: new FormControl('',[Validators.required,Validators.email]),
    password: new FormControl('',[Validators.required,Validators.min(6)]),
  })

  get f(){
    return this.registerForm.controls
  }

  onSubmit(){
    if(this.registerForm.invalid) return
    this.isSubmitting = true
    this.errorMessage = ''
    const registerData = this.registerForm.value as RegisterRequest
    this.authService.register(registerData).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigate(['/auth/login']); 
      },
      error: (error) => {
        this.isSubmitting = false;
        this.errorMessage = error.error.message
        console.log(error)
      }
    })
  }



}

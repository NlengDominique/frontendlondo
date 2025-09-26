import { Component, inject } from '@angular/core';
import {Router, RouterLink } from '@angular/router';
import {FormGroup, FormControl, ReactiveFormsModule,Validators} from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { LoginRequest } from '../../models/auth.interface';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink,ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  private authService = inject(AuthService)
  private router = inject(Router)

  isSubmitting = false
  errorMessage = ''
  loginForm = new FormGroup({
    email: new FormControl('',[Validators.required,Validators.email]),
    password: new FormControl('',[Validators.required,Validators.min(6)]),
  })
    get f(){
    return this.loginForm.controls
  }


  onSubmit(){
    if(this.loginForm.invalid) return
    this.isSubmitting = true
    this.errorMessage = ''
    const loginData = this.loginForm.value as LoginRequest
    this.authService.login(loginData).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigate(['/home']); 
      },
      error: (error) => {
        this.isSubmitting = false;
        this.errorMessage = error.error.message
        console.log(error)
      }
    })
  }

}

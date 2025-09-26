import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, catchError, of, throwError, map } from 'rxjs'; // Ajout de throwError
import { Router } from '@angular/router';
import { User, LoginRequest, RegisterRequest, AuthResponse } from '../models/auth.interface';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private tokenKey = 'token';
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = `${environment.apiUrl}/auth`;
  user = signal<User | undefined | null>(undefined);

  login(credentials: LoginRequest): Observable<User | null | undefined> {
        return this.http.post(`${this.apiUrl}/login`, credentials).pipe(
            tap((result: any) => {
                localStorage.setItem('token', result['access_token']);
                const user = Object.assign(new User(), result['user']);
                this.user.set(user);
            }),
            map(() => this.user())
        );
    }
    register(registerData: RegisterRequest): Observable<AuthResponse> {
      return this.http.post<AuthResponse>(`${this.apiUrl}/register`, registerData).pipe(
        tap(response => {
          const user: User = response.user;
          this.router.navigate(['/auth/login']);
        })
      );
    }

     getUser(): Observable<User | null | undefined> {
        return this.http.get(`${this.apiUrl}/me`).pipe(
            tap((result: any) => {
                const user = Object.assign(new User(), result);
                this.user.set(user);
            }),
            map(() => this.user())
        );
    }

      getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Date.now() / 1000;
      return payload.exp > now;
    } catch (error) {
      return false;
    }
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    this.user.set(null);
    this.router.navigate(['/auth/login']);
  }



}
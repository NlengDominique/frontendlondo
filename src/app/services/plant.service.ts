import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';
import {Observable} from 'rxjs';
import { Plant } from '../models/plant.interface';


@Injectable({
  providedIn: 'root'
})
export class PlantService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/plants`;

  getPlants(): Observable<Plant[]> {
    return this.http.get<Plant[]>(this.apiUrl);
  }

  createPlant(payload: Partial<Plant>): Observable<Plant> {
    return this.http.post<Plant>(this.apiUrl, payload);
  }

  waterPlant(id: number): Observable<Plant> {
    return this.http.post<Plant>(`${this.apiUrl}/${id}/water`, {});
  }
}

import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface WateringEvent {
  plantId: number;
  wateredAt: string;
  amount?: number;
}

@Injectable({ providedIn: 'root' })
export class WateringService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/watering`;

  waterPlant(plantId: number): Observable<any> {
    return this.http.post(`${this.base}/plants/${plantId}`, {});
  }

  getPlantHistory(plantId: number): Observable<WateringEvent[]> {
    return this.http.get<WateringEvent[]>(`${this.base}/plants/${plantId}`);
  }

  getAllHistory(): Observable<WateringEvent[]> {
    return this.http.get<WateringEvent[]>(`${this.base}/all`);
  }
}



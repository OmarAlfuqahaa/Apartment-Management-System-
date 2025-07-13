// src/app/Services/owner.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OwnerService {
  private baseUrl = 'http://localhost:5000/api/owners';    

  constructor(private http: HttpClient) {}

  updateOwnerProfile(id: number, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}`, data);
  }

  updateOwnerPassword(data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/change-password`, data);
  }
}

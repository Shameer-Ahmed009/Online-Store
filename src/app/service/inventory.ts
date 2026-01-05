// inventory.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface InventoryItem {
  productID: number;
  productName: string;
  stockAvailable: number;
  reorderStock: number;
}

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  // Change this to your actual API URL
  private apiUrl = 'https://localhost:7226/api/inventory';  // Your .NET API URL

  constructor(private http: HttpClient) { }

  getAllItems(): Observable<InventoryItem[]> {
    return this.http.get<InventoryItem[]>(this.apiUrl);
  }

  getItem(id: number): Observable<InventoryItem> {
    return this.http.get<InventoryItem>(`${this.apiUrl}/${id}`);
  }

  addItem(item: InventoryItem): Observable<any> {
    return this.http.post(this.apiUrl, item);
  }

  updateItem(id: number, item: InventoryItem): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, item);
  }

  deleteItem(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
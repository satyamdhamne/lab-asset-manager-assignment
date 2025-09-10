import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Asset } from '../models/asset.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AssetService {
  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAssets(): Observable<Asset[]> {
    return this.http.get<Asset[]>(`${this.API_URL}/assets`);
  }

  getAssetById(id: string): Observable<Asset> {
    return this.http.get<Asset>(`${this.API_URL}/assets/${id}`);
  }

  createAsset(asset: Partial<Asset>): Observable<Asset> {
    return this.http.post<Asset>(`${this.API_URL}/assets`, asset);
  }

  updateAsset(id: string, asset: Partial<Asset>): Observable<Asset> {
    return this.http.put<Asset>(`${this.API_URL}/assets/${id}`, asset);
  }

  deleteAsset(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/assets/${id}`);
  }
}

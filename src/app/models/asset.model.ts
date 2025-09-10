export interface Asset {
  id: string;
  name: string;
  description: string;
  category: string;
  location: string;
  status: 'available' | 'reserved' | 'maintenance' | 'out_of_service';
  condition: 'excellent' | 'good' | 'fair' | 'poor';
  purchaseDate: Date;
  lastMaintenanceDate?: Date;
  nextMaintenanceDate?: Date;
  serialNumber?: string;
  model?: string;
  manufacturer?: string;
  ip_address: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AssetFormData {
  name: string;
  description: string;
  category: string;
  location: string;
  condition: 'excellent' | 'good' | 'fair' | 'poor';
  purchaseDate: Date;
  serialNumber?: string;
  model?: string;
  manufacturer?: string;
  ip_address: string;
}

export interface AssetFilters {
  category?: string;
  location?: string;
  status?: string;
  condition?: string;
  search?: string;
}

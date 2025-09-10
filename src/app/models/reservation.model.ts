export interface Reservation {
  id: string;
  assetId: string;
  userId: string;
  startDate: Date;
  endDate: Date;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  purpose: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  asset?: {
    id: string;
    name: string;
    category: string;
    location: string;
  };
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

// Backend response interface (matches actual database schema with JOINs)
export interface ReservationBackendResponse {
  id: string;
  asset_id: string;
  user_id: string;
  start_date: string;
  end_time: string;  // Changed from end_date to end_time to match database
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  purpose: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  // Joined asset data
  asset_name: string;
  asset_category: string;
  asset_location: string;
  // Joined user data
  firstName: string;
  lastName: string;
  email: string;
}

export interface ReservationFormData {
  assetId: string;
  startDate: Date;
  endDate: Date;
  purpose: string;
  notes?: string;
}

export interface ReservationFilters {
  status?: string;
  assetId?: string;
  userId?: string;
  startDate?: Date;
  endDate?: Date;
}
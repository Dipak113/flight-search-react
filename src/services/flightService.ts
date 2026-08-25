import { request } from './apiClient';
import { Flight, ApiResponse } from '../types';

export const flightService = {
  async getAll(paramsObj?: {
    source?: string;
    destination?: string;
    airline?: string;
    minPrice?: number;
    maxPrice?: number;
    maxDuration?: number;
    stops?: number;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: string;
  }): Promise<{ data: Flight[]; pagination: any }> {
    const params = new URLSearchParams();
    if (paramsObj?.source) params.append('source', paramsObj.source);
    if (paramsObj?.destination) params.append('destination', paramsObj.destination);
    if (paramsObj?.airline) params.append('airline', paramsObj.airline);
    if (paramsObj?.minPrice) params.append('minPrice', String(paramsObj.minPrice));
    if (paramsObj?.maxPrice) params.append('maxPrice', String(paramsObj.maxPrice));
    if (paramsObj?.maxDuration) params.append('maxDuration', String(paramsObj.maxDuration));
    if (paramsObj?.stops !== undefined) params.append('stops', String(paramsObj.stops));
    if (paramsObj?.page) params.append('page', String(paramsObj.page));
    if (paramsObj?.limit) params.append('limit', String(paramsObj.limit));
    if (paramsObj?.sortBy) params.append('sortBy', paramsObj.sortBy);
    if (paramsObj?.sortOrder) params.append('sortOrder', paramsObj.sortOrder);

    const queryStr = params.toString() ? `?${params.toString()}` : '';
    const res = await request<Flight[]>(`/flights${queryStr}`);
    return {
      data: res.data || [],
      pagination: res.pagination || { page: 1, limit: 25, total: 0, totalPages: 1 },
    };
  },

  async search(paramsObj: {
    source?: string;
    destination?: string;
    travelDate?: string;
    airline?: string;
    minPrice?: number;
    maxPrice?: number;
    maxDuration?: number;
    sortBy?: string;
    sortOrder?: string;
  }): Promise<Flight[]> {
    const params = new URLSearchParams();
    if (paramsObj.source) params.append('source', paramsObj.source);
    if (paramsObj.destination) params.append('destination', paramsObj.destination);
    if (paramsObj.travelDate) params.append('travelDate', paramsObj.travelDate);
    if (paramsObj.airline) params.append('airline', paramsObj.airline);
    if (paramsObj.minPrice) params.append('minPrice', String(paramsObj.minPrice));
    if (paramsObj.maxPrice) params.append('maxPrice', String(paramsObj.maxPrice));
    if (paramsObj.maxDuration) params.append('maxDuration', String(paramsObj.maxDuration));
    if (paramsObj.sortBy) params.append('sortBy', paramsObj.sortBy);
    if (paramsObj.sortOrder) params.append('sortOrder', paramsObj.sortOrder);

    const res = await request<Flight[]>(`/flights/search?${params.toString()}`);
    return res.data || [];
  },

  async getById(id: string): Promise<Flight> {
    const res = await request<Flight>(`/flights/${id}`);
    if (!res.data) throw new Error('Flight not found');
    return res.data;
  },

  async create(data: {
    search_id: string;
    flight_number?: string;
    airline: string;
    departure_airport: string;
    arrival_airport: string;
    departure_time: string;
    arrival_time: string;
    duration_minutes: number;
    price: number;
    stops?: number;
    aircraft?: string;
  }): Promise<Flight> {
    const res = await request<Flight>('/flights', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!res.data) throw new Error(res.message || 'Failed to create flight');
    return res.data;
  },

  async update(
    id: string,
    data: Partial<{
      flight_number: string;
      airline: string;
      departure_airport: string;
      arrival_airport: string;
      departure_time: string;
      arrival_time: string;
      duration_minutes: number;
      price: number;
      stops: number;
      aircraft: string;
    }>
  ): Promise<Flight> {
    const res = await request<Flight>(`/flights/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (!res.data) throw new Error(res.message || 'Failed to update flight');
    return res.data;
  },

  async delete(id: string): Promise<void> {
    await request(`/flights/${id}`, {
      method: 'DELETE',
    });
  },
};

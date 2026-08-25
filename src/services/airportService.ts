import { request } from './apiClient';
import { Airport, ApiResponse } from '../types';

export const airportService = {
  async getAll(searchQuery?: string, sortBy: string = 'iata_code', order: string = 'asc'): Promise<Airport[]> {
    const params = new URLSearchParams();
    if (searchQuery) params.append('q', searchQuery);
    if (sortBy) params.append('sortBy', sortBy);
    if (order) params.append('order', order);

    const queryStr = params.toString() ? `?${params.toString()}` : '';
    const res = await request<Airport[]>(`/airports${queryStr}`);
    return res.data || [];
  },

  async getById(id: string): Promise<Airport> {
    const res = await request<Airport>(`/airports/${id}`);
    if (!res.data) throw new Error('Airport not found');
    return res.data;
  },

  async create(data: { iata_code: string; name?: string; city?: string; country?: string }): Promise<Airport> {
    const res = await request<Airport>('/airports', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!res.data) throw new Error(res.message || 'Failed to create airport');
    return res.data;
  },

  async update(id: string, data: Partial<{ iata_code: string; name: string; city: string; country: string }>): Promise<Airport> {
    const res = await request<Airport>(`/airports/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (!res.data) throw new Error(res.message || 'Failed to update airport');
    return res.data;
  },

  async delete(id: string): Promise<void> {
    await request(`/airports/${id}`, {
      method: 'DELETE',
    });
  },
};

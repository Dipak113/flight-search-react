import { request } from './apiClient';
import { Search, Flight, ApiResponse } from '../types';

export const searchService = {
  async getAll(paramsObj?: {
    source?: string;
    destination?: string;
    travelDate?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    order?: string;
  }): Promise<{ data: Search[]; pagination: any }> {
    const params = new URLSearchParams();
    if (paramsObj?.source) params.append('source', paramsObj.source);
    if (paramsObj?.destination) params.append('destination', paramsObj.destination);
    if (paramsObj?.travelDate) params.append('travelDate', paramsObj.travelDate);
    if (paramsObj?.page) params.append('page', String(paramsObj.page));
    if (paramsObj?.limit) params.append('limit', String(paramsObj.limit));
    if (paramsObj?.sortBy) params.append('sortBy', paramsObj.sortBy);
    if (paramsObj?.order) params.append('order', paramsObj.order);

    const queryStr = params.toString() ? `?${params.toString()}` : '';
    const res = await request<Search[]>(`/searches${queryStr}`);
    return {
      data: res.data || [],
      pagination: res.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 },
    };
  },

  async getById(id: string): Promise<Search> {
    const res = await request<Search>(`/searches/${id}`);
    if (!res.data) throw new Error('Search not found');
    return res.data;
  },

  async create(data: {
    source_airport_id: string;
    destination_airport_id: string;
    travel_date: string;
    autoGenerateFlights?: boolean;
  }): Promise<Search> {
    const res = await request<Search>('/searches', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!res.data) throw new Error(res.message || 'Failed to create search');
    return res.data;
  },

  async delete(id: string): Promise<{ deletedFlightsCount: number }> {
    const res = await request<{ deletedFlightsCount: number }>(`/searches/${id}`, {
      method: 'DELETE',
    });
    return { deletedFlightsCount: (res as any).deletedFlightsCount || 0 };
  },

  async getFlights(searchId: string, sortBy: string = 'price', sortOrder: string = 'asc'): Promise<Flight[]> {
    const res = await request<Flight[]>(`/searches/${searchId}/flights?sortBy=${sortBy}&sortOrder=${sortOrder}`);
    return res.data || [];
  },
};

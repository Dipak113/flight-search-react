import { request } from './apiClient';
import { DashboardStats } from '../types';

export const statsService = {
  async getDashboardStats(): Promise<DashboardStats> {
    const res = await request<DashboardStats>('/stats');
    if (!res.data) throw new Error('Failed to load dashboard statistics');
    return res.data;
  },

  async resetSeedData(): Promise<string> {
    const res = await request<{ message: string }>('/seed', {
      method: 'POST',
    });
    return res.message || 'Database re-seeded successfully';
  },
};

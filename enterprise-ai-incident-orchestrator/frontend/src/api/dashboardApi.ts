import type { DashboardStats } from '../types/dashboard';

const BASE = 'http://localhost:8000/api/v1/dashboard';

class DashboardApi {
  async getStats(): Promise<DashboardStats> {
    const res = await fetch(`${BASE}/stats`);
    if (!res.ok) throw new Error(`Dashboard stats fetch failed: ${res.status}`);
    return res.json();
  }

  async getHealth(): Promise<unknown> {
    const res = await fetch(`${BASE}/health`);
    if (!res.ok) throw new Error(`Dashboard health fetch failed: ${res.status}`);
    return res.json();
  }

  async getInventory(): Promise<unknown> {
    const res = await fetch(`${BASE}/inventory`);
    if (!res.ok) throw new Error(`Dashboard inventory fetch failed: ${res.status}`);
    return res.json();
  }

  async getActivity(): Promise<unknown> {
    const res = await fetch(`${BASE}/activity`);
    if (!res.ok) throw new Error(`Dashboard activity fetch failed: ${res.status}`);
    return res.json();
  }
}

export const dashboardApi = new DashboardApi();

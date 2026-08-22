import type { DashboardStats } from '../types/dashboard';

export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    // Stub implementation for now
    return {
      last_updated: new Date().toISOString(),
      registered_agents: 10,
      active_connectors: 5,
      applications: 12,
      registered_playbooks: 8,
      uptime: '99.9%',
      running_investigations: 1,
      incidents_today: 3,
      business_agents: 6,
      system_agents: 4,
      completed_today: 2,
    };
  }
};

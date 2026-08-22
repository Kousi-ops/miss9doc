export interface LatestInvestigation {
  id: string;
  status: string;
  started_at: string;
}

export interface DashboardStats {
  registered_agents: number;
  business_agents: number;
  system_agents: number;
  active_connectors: number;
  applications: number;
  registered_playbooks: number;
  incidents_today: number;
  running_investigations: number;
  completed_today: number;
  failed_today: number;
  uptime: string;
  server_time: string;
  last_updated: string;
  latest_investigation: LatestInvestigation | null;
}

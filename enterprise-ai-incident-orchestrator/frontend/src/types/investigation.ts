export interface TimelineEvent {
  id: string;
  timestamp: string;
  phase: string;
  status: string;
  message: string;
  duration?: string;
}

export interface ReasoningResponse {
  customer_goal: string;
  business_flow: string;
  application: string;
  priority: string;
  confidence: number;
  intent: string;
  entities: Record<string, any>;
  risk_score: number;
  recommended_playbook: string;
}

export interface ExecutionStep {
  name: string;
  status: string;
  duration?: string;
}

export interface ExecutionPlanResponse {
  estimated_duration: string;
  execution_steps: ExecutionStep[];
  databases: string[];
  cloudwatch_groups: string[];
  business_agents: string[];
  system_agents: string[];
}

export interface InvestigationMetadata {
  progress: number;
  current_phase: string;
  started_at: string;
  estimated_completion: string;
}

export interface InvestigationResponse {
  investigation_id: string;
  status: string;
  customer_issue: string;
  resolution_status: string;
  assigned_team: string;
  meeting_status: string;
  jira_status: string;
  timeline: TimelineEvent[];
  reasoning: ReasoningResponse;
  execution_plan: ExecutionPlanResponse;
  metadata: InvestigationMetadata;
}


export interface InvestigationResponseEnvelope {
  success: boolean;
  api_version: string;
  timestamp: string;
  data: InvestigationResponse;
}

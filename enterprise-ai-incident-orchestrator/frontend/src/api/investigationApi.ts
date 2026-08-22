import type { InvestigationResponse, InvestigationResponseEnvelope } from '../types/investigation';

const API_BASE = 'http://127.0.0.1:8000';

class InvestigationApi {
  async start(
    customerIssue: string,
    location?: string,
    application?: string,
    priority?: string
  ): Promise<InvestigationResponse> {
    const response = await fetch(`${API_BASE}/api/v1/investigations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customer_issue: customerIssue,
        location: location || '',
        application: application || '',
        priority: priority || 'Auto',
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to start investigation: ${response.statusText}`);
    }

    const envelope: InvestigationResponseEnvelope = await response.json();
    return envelope.data;
  }

  async get(id: string): Promise<InvestigationResponse> {
    const response = await fetch(`${API_BASE}/api/v1/investigations/${id}`);

    if (!response.ok) {
      throw new Error(`Failed to fetch investigation ${id}: ${response.statusText}`);
    }

    const envelope: InvestigationResponseEnvelope = await response.json();
    return envelope.data;
  }
}

export const investigationApi = new InvestigationApi();
export default investigationApi;

# Enterprise AI Incident Orchestrator Architecture

This document outlines the architecture of the **Enterprise AI Incident Orchestrator**, a multi-agent system built to intake, investigate, analyze, collaborate, resolve, and report on corporate IT incidents.

## System Overview

The system uses a centralized workflow orchestrator that directs execution through a 19-stage incident management lifecycle.

```mermaid
graph TD
    %% Intake
    A[1. Incident Intake] --> B[2. Incident Intelligence]
    B --> C[3. Enterprise Knowledge Graph]
    C --> D[4. Service Discovery]
    
    %% Investigation & Correlation
    D --> E1[5. Parallel Business Investigation]
    E1 --> E2[6. Parallel System Investigation]
    E2 --> F[7. Correlation Engine]
    F --> G[8. Root Cause Analysis]
    G --> H[9. AI Recommendations]
    
    %% Collaboration & Communication
    H --> I[10. Jira Ticket Creation]
    I --> J[11. Slack Channel Alerts]
    J --> K[12. War Room Setup]
    K --> L[13. OnCall Lookup]
    
    %% Resolution & Verification
    L --> M[14. Engineering Fix]
    M --> N[15. Approval Gate]
    N --> O[16. QA Retest & Validation]
    
    %% Closure
    O --> P[17. Customer Update]
    P --> Q[18. Knowledge Base Update]
    Q --> R[19. Incident Closure]
```

## Core Components

1. **Orchestrator (`backend/orchestrator/`)**:
   - `incident_workflow.py`: Manages transition rules and steps.
   - `parallel_execution.py`: Launches investigative agents concurrently.
   - `supervisor.py`: Oversees execution flags and error recoveries.

2. **Agents (`backend/agents/`)**:
   - Organized into five specialized layers:
     - `decision_agents/`: Handles alert triage, dynamic investigation planning, correlation, RCA, and recommendations.
     - `business_agents/`: Probes business-facing flow anomalies (Transaction, Reservation, Payment, QR, Location, Configuration, Customer, Notification, Reporting, Vehicle).
     - `system_agents/`: Inspects infrastructure systems and telemetry metrics (Application, API, Database, CloudWatch, Infrastructure, Network, Security, Monitoring).
     - `collaboration_agents/`: Orchestrates communications, ticketing, and channel syncs (Jira, Slack, GMeet, War Room, Meeting Minutes, Customer Updates).
     - `resolution_agents/`: Coordinates mitigation actions, approvals, validation tests, and closure.

3. **Enterprise Registry Layer (`backend/enterprise/registry/`)**:
   - `application_registry.py`: Central registry of all microservices and endpoints.
   - `business_flow_registry.py`: Defines business transactions and tracking paths.
   - `ownership_registry.py`: Maps services and scopes to product owners and teams.
   - `oncall_registry.py`: Look up rotations and schedules for targeted notifications.

4. **State Management (`backend/state/`)**:
   - `incident_state.py`: Global incident data schema.
   - `workflow_state.py`: Handles state persistence and pausing.

5. **Integrations & Services (`backend/integrations/`, `backend/services/` & `backend/mcp/`)**:
   - Platform clients and MCP servers to connect and update external ticketing (Jira), communication channels (Slack, Zoom War Rooms), on-call routing (PagerDuty), and notification dispatches.

6. **Connector Layer (`backend/connectors/`)**:
   - Standardized connectivity wrappers for external endpoints (Application, Database, CloudWatch, Jira, Slack, GMeet, and AWS Workspace) that abstract raw network configurations away from the agent logic.

7. **Decision Models (`backend/decision_models/`)**:
   - Houses structured type schemas (e.g. triage decision, investigation plan, correlation result, RCA result, and recommendation types) to enforce typed agent returns instead of raw dict payloads.

8. **Prompt Template Layer (`backend/enterprise/inventory/prompts/`)**:
   - Decoupled plain text prompt templates (triage, planner, correlation, RCA, and recommendation prompts) to allow prompt engineers to iterate on AI behaviors and instructions without modifying Python application code.



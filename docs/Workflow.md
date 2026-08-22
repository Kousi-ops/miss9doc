# Incident Management Workflow

This document details the step-by-step process executed by the **Enterprise AI Incident Orchestrator** for incident response.

---

## The 19-Step Lifecycle

### 1. Incident Intake
- **Agent/Service**: `api/routes/intake.py`
- **Description**: Receives the raw alert metadata or support ticket from integrations (e.g., Datadog, email, webhook) and initiates the workflow state.

### 2. Incident Intelligence & Triage
- **Agent/Service**: `agents/decision_agents/incident_triage_agent.py`
- **Description**: Classifies urgency, extracts error keywords, and assesses critical indicators from the intake payload.

### 3. Enterprise Knowledge Graph
- **Agent/Service**: `enterprise_inventory/` references
- **Description**: Queries service relationships, dependency tables, and system inventory to build an incident dependency context map.

### 4. Service Discovery & Planner
- **Agent/Service**: `agents/decision_agents/investigation_planner_agent.py`
- **Description**: Resolves which specific microservices, databases, or API routes are primary candidates for the malfunction.

### 5. Parallel Business Investigation
- **Agent/Service**: `orchestrator/parallel_execution.py`
- **Description**: Asynchronously invokes the business investigation sub-agents under `agents/business_agents/`:
  - **Transaction Agent**: Investigates booking and transaction flows.
  - **Reservation Agent**: Checks reservation logs and database locks.
  - **Payment Agent**: Probes payment gateway processing status and latencies.
  - **QR Agent**: Evaluates QR code generation and validation error logs.
  - **Location Agent**: Inspects GPS tracking and geolocation synchronization.
  - **Configuration Agent**: Verifies configuration values, settings, and updates.
  - **Customer Agent**: Queries active user session reports and support histories.
  - **Notification Agent**: Checks SMS and email messaging dispatch status.
  - **Reporting Agent**: Queries analytics reporting pipelines and trace metrics.
  - **Vehicle Agent**: Inspects vehicle status logs and telemetry.

### 6. Parallel System Investigation
- **Agent/Service**: `orchestrator/parallel_execution.py`
- **Description**: Asynchronously invokes the system infrastructure and service telemetry sub-agents under `agents/system_agents/`:
  - **Application Agent**: Probes application error logs and status endpoints.
  - **API Agent**: Inspects backend REST API route responses and latencies.
  - **Database Agent**: Probes slow SQL queries, connection pools, and database locks.
  - **CloudWatch Agent**: Monitors AWS host and service metrics.
  - **Infrastructure Agent**: Checks virtualization, Kubernetes nodes, and container status.
  - **Network Agent**: Analyzes VPC connectivity, DNS latency, and proxy health.
  - **Security Agent**: Scans audit logs for authentication/access spikes.
  - **Monitoring Agent**: Checks health signals from monitoring dashboards and alarms.

### 7. Correlation Engine
- **Agent/Service**: `agents/decision_agents/correlation_agent.py`
- **Description**: Filters, deduplicates, and groups metrics and log alerts collected during the investigation stage to align events.

### 8. Root Cause Analysis (RCA)
- **Agent/Service**: `agents/decision_agents/rca_agent.py`
- **Description**: Synthesizes inputs to isolate the ultimate root cause of the incident.

### 9. AI Recommendations
- **Agent/Service**: `agents/decision_agents/recommendation_agent.py`
- **Description**: Suggests runbooks, mitigation plans, code changes, or recovery options based on historical failures.

### 10. Jira
- **Agent/Service**: `agents/collaboration_agents/jira_agent.py`
- **Description**: Automatically creates and updates the parent incident ticket on the company Jira board.

### 11. Slack
- **Agent/Service**: `agents/collaboration_agents/slack_agent.py`
- **Description**: Sends structured alert cards to operations channels containing short summaries, direct links, and action buttons.

### 12. War Room
- **Agent/Service**: `agents/collaboration_agents/war_room_agent.py` & `gmeet_agent.py`
- **Description**: Establishes a dedicated incident Slack/Teams channel and Google Meet bridge for live coordination.

### 13. OnCall Lookup
- **Agent/Service**: `enterprise_inventory/ownership/` & `services/knowledge_service.py`
- **Description**: Look up rotation listings to alert active engineers mapped to the failing service.

### 14. Engineering Fix
- **Agent/Service**: Manual Action / Automation script
- **Description**: Engineers perform code modifications, service restarts, rollback deployments, or configuration adjustments.

### 15. Approval
- **Agent/Service**: `agents/resolution_agents/approval_agent.py`
- **Description**: Tracks manual authorization token submissions before promoting fixes to production environments.

### 16. QA Retest & Validation
- **Agent/Service**: `agents/resolution_agents/retest_agent.py` & `validation_agent.py`
- **Description**: Re-runs sanity test suites, check endpoints, and monitors logs to guarantee the service is operational.

### 17. Customer Update
- **Agent/Service**: `agents/collaboration_agents/customer_update_agent.py`
- **Description**: Drafts public updates for external status pages or drafts emails to key account managers.

### 18. Knowledge Base Update
- **Agent/Service**: `agents/resolution_agents/closure_agent.py` & `services/knowledge_service.py` (updates `enterprise_inventory/playbooks/`)
- **Description**: Appends the new findings, actual RCA details, and recovery timeline to the system knowledge bases.

### 19. Incident Closure
- **Agent/Service**: `agents/resolution_agents/closure_agent.py`
- **Description**: Closes all active alerts, Jira issues, slack threads, and archives the incident state file.

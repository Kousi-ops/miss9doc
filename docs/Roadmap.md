# Product Release Roadmap

This roadmap details the versioned development phases for the **Enterprise AI Incident Orchestrator**. 

---

## Release Schedule

```mermaid
gantt
    title Incident Orchestrator Release Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1
    v1.0 Core Investigation     :active, 2026-06-01, 30d
    section Phase 2
    v1.5 Collaboration          : 2026-07-01, 20d
    section Phase 3
    v2.0 Resolution & QA        : 2026-07-20, 20d
    section Phase 4
    v3.0 Knowledge & AI         : 2026-08-10, 25d
    section Phase 5
    v4.0 MCP Integrations       : 2026-09-05, 30d
    section Phase 6
    v5.0 Multi-Incident / Pred  : 2026-10-05, 30d
```

---

## Detailed Releases

### 🚀 v1.0 – Core Incident Investigation
*Focus: Foundation, Asynchronous Investigations, Analysis Pipeline*
- **Intake & Intelligence**: Parse logs/alerts, classify severity.
- **Service Discovery**: Scan static service map to isolate source microservices.
- **Parallel Investigation**: Concurrently query Business flow agents (Transaction, Reservation, etc.) and System telemetry agents (Application, API, Database, Network, Security, etc.).
- **RCA & Correlation**: Deduplicate issues and compute candidate root causes with recommendations.

### 💬 v1.5 – Collaboration
*Focus: External communication, incident war rooms, on-call alert loops*
- **Jira**: Generate tickets automatically, link dependencies, and assign issues.
- **Slack**: Render rich interactive diagnostic cards in alerts channels.
- **War Room**: Spawn dedicated chat channels and initiate conference bridges.
- **On-Call Lookup**: Retrieve rosters from paging systems (e.g. PagerDuty) to alert responders.

### 🛡️ v2.0 – Resolution & Validation
*Focus: Automated testing, self-healing orchestration, approvals*
- **Engineering Fix**: Apply automated remediation actions (e.g., scale replica count, restart application pool).
- **Approval Gate**: Human-in-the-loop validation checkpoints requiring interactive sign-offs.
- **QA Retest**: Execute health probes to verify regression testing passes post-remediation.
- **Closure**: Update tickets to "Resolved" state and compile closure summaries.

### 🧠 v3.0 – Knowledge Graph & AI Recommendations
*Focus: Knowledge graphs and cognitive recommendation reasoning*
- **Enterprise Knowledge Graph**: Build semantic relationships between microservices, deployments, and databases.
- **AI Recommendation Engine**: Feed graph details to generate rich runbook matches based on historical context.

### 🔌 v4.0 – MCP-based Enterprise Integrations
*Focus: Extensible enterprise interface standard*
- **Model Context Protocol (MCP)**: Decouple direct database and CloudWatch connections. Connect via unified MCP servers (`jira_server`, `slack_server`, `cloudwatch_server`, etc.).

### 🔮 v5.0 – Multi-Incident Orchestration & Predictive Analysis
*Focus: Scale, predictive alerts, dependency modeling*
- **Concurrent Scaling**: Orchestrate multiple complex incidents simultaneously.
- **Predictive Alerts**: Analyze latency and IO trends to warn of bottlenecks before incidents trigger.

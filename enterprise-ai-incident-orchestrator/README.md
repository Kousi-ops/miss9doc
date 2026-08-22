# Enterprise AI Incident Orchestrator

An intelligent, multi-agent AI incident management and orchestration framework designed to automate the corporate IT incident response lifecycle.

---

## Architecture Overview

The system automates a 19-stage incident management lifecycle, dividing work across specialized agent groups (Decision, Business, System, Collaboration, and Resolution agents).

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

See [docs/Architecture.md](docs/Architecture.md) for more details.

---

## Release Roadmap

We treat the development of the orchestrator as a series of versioned releases to ensure stability, clarity, and clean milestones:

* **🚀 v1.0 – Core Incident Investigation (Current Focus)**
  * Asynchronous, parallel dual-layer investigation engine (Business flow and System telemetry agents).
  * Automatic Correlation, RCA, and AI-driven recommendations (Steps 1–9).
* **💬 v1.5 – Collaboration**
  * Automated ticketing and communication setups (Jira, Slack, War Room, On-Call Lookup).
* **🛡️ v2.0 – Resolution & Validation**
  * Human-in-the-loop approval checkpoints, automated fix simulations, and QA validation.
* **🧠 v3.0 – Knowledge Graph & AI Recommendations**
  * Service dependency maps powered by Enterprise Knowledge Graph connections.
* **🔌 v4.0 – MCP-based Enterprise Integrations**
  * Shift infrastructure to Model Context Protocol (MCP) servers.
* **🔮 v5.0 – Multi-Incident Orchestration & Predictive Analysis**
  * Advanced concurrent handling and telemetry prediction capabilities.

See [docs/Roadmap.md](docs/Roadmap.md) for detailed deliverables per milestone.

---

## Getting Started (v1.0 Development)

To run the pipeline and simulate incident investigations:

```bash
# Install dependencies
pip install -r requirements.txt

# Run the core investigation pipeline test
python backend/orchestrator/test_v1_pipeline.py
```

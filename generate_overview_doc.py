import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
import os

def create_document():
    doc = docx.Document()

    # Set margins
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(0.8)
        section.bottom_margin = Inches(0.8)
        section.left_margin = Inches(0.8)
        section.right_margin = Inches(0.8)

    # Styles & Colors
    # Primary: Deep Navy (#0F172A), Accent: Indigo/Vibrant Teal (#0EA5E9), Secondary: Dark Slate (#334155)
    
    # Title
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_title = p_title.add_run("Enterprise AI Incident Orchestrator")
    run_title.font.name = "Arial"
    run_title.font.size = Pt(24)
    run_title.font.bold = True
    run_title.font.color.rgb = RGBColor(15, 23, 42)

    # Subtitle
    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_sub = p_sub.add_run("Project Technical Overview & Agentic AI Architecture")
    run_sub.font.name = "Arial"
    run_sub.font.size = Pt(14)
    run_sub.font.italic = True
    run_sub.font.color.rgb = RGBColor(14, 165, 233)
    
    doc.add_paragraph().paragraph_format.space_after = Pt(12)

    def add_heading_1(text):
        h = doc.add_paragraph()
        h.paragraph_format.space_before = Pt(18)
        h.paragraph_format.space_after = Pt(6)
        run = h.add_run(text)
        run.font.name = "Arial"
        run.font.size = Pt(16)
        run.font.bold = True
        run.font.color.rgb = RGBColor(15, 23, 42)
        return h

    def add_heading_2(text):
        h = doc.add_paragraph()
        h.paragraph_format.space_before = Pt(12)
        h.paragraph_format.space_after = Pt(4)
        run = h.add_run(text)
        run.font.name = "Arial"
        run.font.size = Pt(13)
        run.font.bold = True
        run.font.color.rgb = RGBColor(14, 165, 233)
        return h

    def add_body(text, bold_prefix=None):
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.line_spacing = 1.15
        if bold_prefix:
            r_bold = p.add_run(bold_prefix)
            r_bold.font.name = "Arial"
            r_bold.font.size = Pt(10.5)
            r_bold.font.bold = True
            r_bold.font.color.rgb = RGBColor(51, 65, 85)
        r_text = p.add_run(text)
        r_text.font.name = "Arial"
        r_text.font.size = Pt(10.5)
        r_text.font.color.rgb = RGBColor(51, 65, 85)
        return p

    def add_bullet(text, bold_prefix=None):
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.15
        if bold_prefix:
            r_bold = p.add_run(bold_prefix)
            r_bold.font.name = "Arial"
            r_bold.font.size = Pt(10.5)
            r_bold.font.bold = True
            r_bold.font.color.rgb = RGBColor(15, 23, 42)
        r_text = p.add_run(text)
        r_text.font.name = "Arial"
        r_text.font.size = Pt(10.5)
        r_text.font.color.rgb = RGBColor(51, 65, 85)
        return p

    # Section 1: Project Overview
    add_heading_1("1. Project Executive Overview")
    add_body("The Enterprise AI Incident Orchestrator (EAIOF) is an intelligent, multi-agent AI incident management and orchestration framework built to automate the complex lifecycle of corporate IT incident response. Modern enterprise infrastructures consist of interconnected microservices, cloud telemetry systems, databases, and application business logic. When an outage occurs, human IT teams spend crucial time triaging alerts, collecting logs across multiple telemetry tools, identifying root causes, and executing remediation steps.")
    add_body("EAIOF addresses this challenge by deploying autonomous, specialized AI agents operating under a hierarchical supervisor framework. It orchestrates a 19-stage incident response pipeline—from real-time issue intake and multi-layer parallel investigation to automated Root Cause Analysis (RCA), engineering resolution, and post-incident reporting.")

    # Section 2: Main Page Interface & Command Center
    add_heading_1("2. Command Center UI & Main Page Interface")
    add_body("The framework features a sleek, high-visibility dark-mode dashboard designed for Site Reliability Engineers (SREs), Incident Commanders, and IT Operations teams.")
    
    img_path = r"C:\Users\kcdiv\.gemini\antigravity-ide\brain\24c60d33-494b-4397-907b-f9b8cee93b08\main_page_screenshot.png"
    if os.path.exists(img_path):
        p_img = doc.add_paragraph()
        p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_img.paragraph_format.space_before = Pt(8)
        p_img.paragraph_format.space_after = Pt(4)
        run_img = p_img.add_run()
        run_img.add_picture(img_path, width=Inches(6.2))
        
        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap.paragraph_format.space_after = Pt(12)
        r_cap = p_cap.add_run("Figure 1: Enterprise AI Operations Command Center Main Page Dashboard")
        r_cap.font.name = "Arial"
        r_cap.font.size = Pt(9)
        r_cap.font.italic = True
        r_cap.font.color.rgb = RGBColor(100, 116, 139)

    add_heading_2("Key Dashboard Components:")
    add_bullet(" High-level system readiness status bar showing active agents (10 Online), connectors (5 operational), application footprint (12 apps monitored), and overall system uptime (99.9%).", bold_prefix="Status Indicator Bar:")
    add_bullet(" Clean intake panel allowing engineers to submit natural language incident reports (e.g., 'Customer paid successfully but barrier did not open').", bold_prefix="Customer Issue Intake:")
    add_bullet(" Dynamic context selectors for geographic location, affected product auto-detection, and priority assignment.", bold_prefix="Context Controls:")
    add_bullet(" Live operational telemetry tracking total incidents today (3 total, 1 active running), active AI agents (6 Business, 4 System), and overall framework health.", bold_prefix="Operational Metrics Cards:")
    add_bullet(" Real-time streaming pane displaying agent execution steps, evidence collection, and investigation progress side-by-side with incident intake.", bold_prefix="Investigation Details Panel:")

    # Section 3: Agentic AI Concepts & Architecture
    add_heading_1("3. Agentic AI Concepts & Multi-Agent Architecture")
    add_body("The core architectural innovation of EAIOF lies in its implementation of advanced Agentic AI design patterns, shifting from monolithic LLM prompts to distributed, goal-oriented autonomous agents.")

    add_heading_2("1. Multi-Agent Orchestration & Supervisor Hierarchy")
    add_body("Rather than using a single model to diagnose problems, EAIOF organizes autonomous agents into specialized operational tiers directed by a central Supervisor Agent:")
    add_bullet(" Responsible for initial triage, breaking down customer complaints into operational goals, and formulating dynamic investigation plans.", bold_prefix="Decision Agents: ")
    add_bullet(" Domain-specific agents (TransactionAgent, PaymentAgent, VehicleAgent, BarrierControllerAgent) that trace business logic execution and workflow state across application services.", bold_prefix="Business Agents: ")
    add_bullet(" Telemetry-focused agents (CloudWatchAgent, DatabaseAgent, InfrastructureAgent, SecurityAgent) that query backend connectors for error logs, connection timeouts, metrics, and network traces.", bold_prefix="System Agents: ")
    add_bullet(" Automated integrations for Jira ticket creation, Slack alerts, War Room setup, and On-Call engineer lookup.", bold_prefix="Collaboration Agents: ")

    add_heading_2("2. Asynchronous Dual-Layer Parallel Investigation")
    add_body("When an incident is triaged, the framework executes investigation workflows across two parallel tracks simultaneously:")
    add_bullet(" Evaluates transaction records, customer journey events, and business rules to pinpoint functional failures.", bold_prefix="Business Flow Layer: ")
    add_bullet(" Pulls system-level logs, CloudWatch traces, DB pool health, and container state to detect underlying infrastructure defects.", bold_prefix="System Telemetry Layer: ")
    add_body("By executing these investigations concurrently using Python asyncio, the framework reduces incident triage and diagnosis time from minutes or hours down to seconds.")

    add_heading_2("3. Reasoning Engine & Correlation Strategy")
    add_body("EAIOF integrates an explicit Reasoning Service that synthesizes outputs from both investigation tracks. The Correlation Engine matches business flow anomalies (e.g., payment success without barrier trigger) with system errors (e.g., CloudWatch 504 Gateway Timeout in barrier_controller service), establishing definitive Root Cause Analysis (RCA) backed by concrete telemetry evidence.")

    add_heading_2("4. Human-in-the-Loop & Safety Approval Gates")
    add_body("Agentic AI requires strict safety controls. EAIOF enforces approval gates (Stage 15) before executing automated engineering fixes or script remediations, ensuring human operators retain full command while leveraging AI speed.")

    # Section 4: 19-Stage Incident Lifecycle
    add_heading_1("4. Comprehensive 19-Stage Incident Lifecycle")
    
    table = doc.add_table(rows=1, cols=3)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr_cells = table.rows[0].cells
    hdr_cells[0].text = "Phase"
    hdr_cells[1].text = "Stage Range"
    hdr_cells[2].text = "Description & Responsible Agents"
    
    # Format table header
    for cell in hdr_cells:
        cell._tc.get_or_add_tcPr().append(parse_xml(r'<w:shd {} w:fill="0F172A"/>'.format(nsdecls('w'))))
        for p in cell.paragraphs:
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            for r in p.runs:
                r.font.name = "Arial"
                r.font.bold = True
                r.font.color.rgb = RGBColor(255, 255, 255)
                r.font.size = Pt(10)

    stages_data = [
        ("Intake & Intelligence", "Stages 1 - 4", "Incident Intake, Intelligence Parsing, Enterprise Knowledge Graph resolution, and Service Discovery."),
        ("Parallel Investigation", "Stages 5 - 6", "Dual-track parallel execution across specialized Business Agents and System Telemetry Agents."),
        ("Analysis & RCA", "Stages 7 - 9", "Correlation Engine processing, Root Cause Analysis synthesis, and AI Recommendation generation."),
        ("Collaboration", "Stages 10 - 13", "Automated Jira ticket creation, Slack channel alerts, War Room setup, and On-Call roster lookup."),
        ("Resolution & Validation", "Stages 14 - 16", "Automated engineering fix execution, Human Approval Gate, and QA validation retesting."),
        ("Closure & Knowledge", "Stages 17 - 19", "Customer communication update, Enterprise Knowledge Base update, and official Incident Closure.")
    ]

    for phase, stages, desc in stages_data:
        row_cells = table.add_row().cells
        row_cells[0].text = phase
        row_cells[1].text = stages
        row_cells[2].text = desc
        for i, cell in enumerate(row_cells):
            cell._tc.get_or_add_tcPr().append(parse_xml(r'<w:shd {} w:fill="F8FAFC"/>'.format(nsdecls('w'))))
            for p in cell.paragraphs:
                for r in p.runs:
                    r.font.name = "Arial"
                    r.font.size = Pt(9.5)
                    r.font.color.rgb = RGBColor(51, 65, 85)

    doc.add_paragraph().paragraph_format.space_after = Pt(12)

    # Section 5: Summary & Getting Started
    add_heading_1("5. Conclusion & Running the Project")
    add_body("The Enterprise AI Incident Orchestrator demonstrates how multi-agent LLM systems can transform complex IT operations into automated, self-diagnosing, and resilient workflows.")
    
    add_heading_2("Project Setup & Commands:")
    add_bullet("pip install -r requirements.txt", bold_prefix="Backend Installation: ")
    add_bullet("python -m uvicorn backend.main:app --reload --port 8000", bold_prefix="Backend API Server: ")
    add_bullet("cd frontend && npm install && npm run dev", bold_prefix="Frontend Command Center: ")
    add_bullet("python backend/orchestrator/test_v1_pipeline.py", bold_prefix="Pipeline Execution Test: ")

    # Save
    out_dir = r"C:\Users\kcdiv\.gemini\antigravity-ide\brain\24c60d33-494b-4397-907b-f9b8cee93b08"
    out_path_artifact = os.path.join(out_dir, "Enterprise_AI_Incident_Orchestrator_Overview.docx")
    out_path_project = r"c:\Users\kcdiv\Documents\enterprise-ai-incident-orchestrator\Enterprise_AI_Incident_Orchestrator_Overview.docx"

    doc.save(out_path_artifact)
    doc.save(out_path_project)
    print("Word document generated successfully at:", out_path_project)

if __name__ == "__main__":
    create_document()

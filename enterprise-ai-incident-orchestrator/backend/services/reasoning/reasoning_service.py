from backend.core.base_service import BaseService
from backend.decision_models.triage_decision import TriageDecision
from backend.models.reasoning_result import ReasoningResult


class ReasoningService(BaseService):
    """
    Enterprise AI Operations Framework (EAIOF)

    Central reasoning engine.

    Current Version:
        - Rule Based

    Future:
        - Ollama
        - RAG
        - Hybrid Reasoning
    """

    def __init__(self):
        super().__init__(name="ReasoningService")

    def execute(
        self,
        description: str,
        application: str = "",
        location: str = ""
    ) -> TriageDecision:

        decision = TriageDecision()

        text = description.lower()

        # --------------------------------------------------
        # Incident Summary
        # --------------------------------------------------

        decision.incident_summary = description

        # --------------------------------------------------
        # Customer Goal
        # --------------------------------------------------

        decision.customer_goal = self._detect_customer_goal(text)

        # --------------------------------------------------
        # Business Domain
        # --------------------------------------------------

        decision.business_domains = self._detect_business_domains(text)

        # --------------------------------------------------
        # Business Flow
        # --------------------------------------------------

        decision.business_flows = self._detect_business_flows(text)

        # --------------------------------------------------
        # Priority
        # --------------------------------------------------

        decision.priority = self._detect_priority(text)

        # --------------------------------------------------
        # Business Agents
        # --------------------------------------------------

        decision.recommended_business_agents = \
            self._recommend_business_agents(text)

        # --------------------------------------------------
        # System Agents
        # --------------------------------------------------

        decision.recommended_system_agents = \
            self._recommend_system_agents(text)

        # --------------------------------------------------
        # Clarification Questions
        # --------------------------------------------------

        decision.clarification_questions = \
            self._build_questions(
                application,
                location
            )

        # --------------------------------------------------
        # Confidence
        # --------------------------------------------------

        decision.confidence = self._calculate_confidence(
            decision
        )

        # --------------------------------------------------
        # Reasoning
        # --------------------------------------------------

        decision.reasoning = self._generate_reasoning(
            decision
        )

        return decision

    def reason(self, customer_issue: str) -> ReasoningResult:

        issue = customer_issue.lower()

        result = ReasoningResult()

        # -------------------------
        # Intent
        # -------------------------

        if "barrier" in issue or "gate" in issue:

            result.customer_goal = "Complete Parking Exit"

            result.reasoning_steps.append(
                "Customer wants to exit parking."
            )

        # -------------------------
        # Business Flow
        # -------------------------

        if "paid" in issue:

            result.business_flow = "Parking Transaction"

            result.reasoning_steps.append(
                "Payment indicates parking transaction."
            )

        # -------------------------
        # Application
        # -------------------------

        result.application = "MySpot"

        # -------------------------
        # Investigation
        # -------------------------

        result.investigation_type = "Transaction Investigation"

        # -------------------------
        # Priority
        # -------------------------

        result.priority = "P1"

        # -------------------------
        # Agents
        # -------------------------

        result.business_agents = [
            "TransactionAgent"
        ]

        result.system_agents = [
            "ApplicationAgent",
            "DatabaseAgent",
            "CloudWatchAgent"
        ]

        # -------------------------
        # Confidence
        # -------------------------

        result.confidence = 96.0

        return result

    # ======================================================
    # PRIVATE METHODS
    # ======================================================

    def _detect_customer_goal(self, text):

        if "payment" in text:
            return "Complete Payment"

        if "reservation" in text:
            return "Create Reservation"

        if "qr" in text:
            return "QR Validation"

        if "exit" in text:
            return "Vehicle Exit"

        if "login" in text:
            return "User Authentication"

        return "General Operation"

    def _detect_business_domains(self, text):

        domains = []

        if "payment" in text:
            domains.append("Payment")

        if "transaction" in text:
            domains.append("Transaction")

        if "reservation" in text:
            domains.append("Reservation")

        if "location" in text:
            domains.append("Location")

        if "qr" in text:
            domains.append("QR")

        if not domains:
            domains.append("General")

        return domains

    def _detect_business_flows(self, text):

        flows = []

        if "payment" in text:
            flows.append("Payment Workflow")

        if "transaction" in text:
            flows.append("Transaction Workflow")

        if "reservation" in text:
            flows.append("Reservation Workflow")

        if "exit" in text:
            flows.append("Exit Workflow")

        return flows

    def _detect_priority(self, text):

        if "all locations" in text:
            return "P1"

        if "critical" in text:
            return "P1"

        if "multiple" in text:
            return "P1"

        if "payment" in text:
            return "P1"

        return "P2"

    def _recommend_business_agents(self, text):

        agents = []

        if "payment" in text:
            agents.append("PaymentAgent")

        if "transaction" in text:
            agents.append("TransactionAgent")

        if "reservation" in text:
            agents.append("ReservationAgent")

        if "location" in text:
            agents.append("LocationAgent")

        if "qr" in text:
            agents.append("QRAgent")

        return agents

    def _recommend_system_agents(self, text):

        agents = []

        agents.append("ApplicationAgent")

        if "payment" in text or "transaction" in text:
            agents.append("DatabaseAgent")

        agents.append("CloudWatchAgent")

        return agents

    def _build_questions(
        self,
        application,
        location
    ):

        questions = []

        if not application:
            questions.append(
                "Which application is affected?"
            )

        if not location:
            questions.append(
                "Which location is affected?"
            )

        return questions

    def _calculate_confidence(
        self,
        decision
    ):

        score = 100

        score -= len(
            decision.clarification_questions
        ) * 15

        return max(score, 40)

    def _generate_reasoning(
        self,
        decision
    ):

        return (
            f"Customer goal identified as "
            f"{decision.customer_goal}. "
            f"Business domains detected: "
            f"{', '.join(decision.business_domains)}. "
            f"Recommended investigation "
            f"through "
            f"{', '.join(decision.recommended_business_agents)} "
            f"followed by "
            f"{', '.join(decision.recommended_system_agents)}."
        )


reasoning_service = ReasoningService()
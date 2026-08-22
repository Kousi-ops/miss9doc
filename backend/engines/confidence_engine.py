from backend.engines.root_cause_engine import RootCauseResult


class ConfidenceEngine:
    def decide(self, confidence: float, rca: RootCauseResult) -> str:
        teams_count = len(rca.affected_teams)
        
        # Rule 1: Confidence < 70% or more than 2 teams affected -> automatically spin up war room
        if confidence < 70.0 or teams_count > 2:
            return "WAR_ROOM"
            
        # Rule 2: Confidence >= 95% and exactly 1 team affected -> Auto-assign ticket
        if confidence >= 95.0 and teams_count == 1:
            return "AUTO_ASSIGN"
            
        # Rule 3: Confidence between 70% and 95% or 2 teams affected -> Recommend a meeting
        return "RECOMMEND_MEETING"


confidence_engine = ConfidenceEngine()

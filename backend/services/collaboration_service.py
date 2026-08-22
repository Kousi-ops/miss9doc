from typing import List


class CollaborationService:
    """
    Decoupled service handling collaboration logic (e.g. meeting requirements).
    """

    def evaluate_meeting_requirement(self, affected_teams: List[str]) -> str:
        """
        Evaluate meeting requirement:
        - 1 team: NOT_REQUIRED
        - 2 teams: OPTIONAL
        - >2 teams: REQUIRED
        """
        team_count = len(affected_teams)
        if team_count <= 1:
            return "NOT_REQUIRED"
        elif team_count == 2:
            return "OPTIONAL"
        else:
            return "REQUIRED"


collaboration_service = CollaborationService()

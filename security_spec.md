# TacticsForge Security Specification

## Data Invariants
1. A Decision must be tied to a valid matchId and userId.
2. meritScore is system-calculated and should only be updatable by high-merit logic or server (in this demo, we validate the range).
3. Users can only edit their own profile.

## The Dirty Dozen Payloads (Rejection Tests)
- Payload 1: Update totalScore directly in User profile. -> DENIED
- Payload 2: Create a Decision for another userId. -> DENIED
- Payload 3: Inject large string as decisionId. -> DENIED
- Payload 4: Update a terminal Decision (already scored). -> DENIED
- Payload 5: Set meritScore higher than 100. -> DENIED
- Payload 6: Delete a Match document. -> DENIED
- Payload 7: Create a Match document as a non-admin. -> DENIED
- Payload 8: Update match teams array. -> DENIED
- Payload 9: Empty userId in Decision. -> DENIED
- Payload 10: Invalid role in User badge. -> DENIED
- Payload 11: Spoof request.time in Decision. -> DENIED
- Payload 12: Read another user's PII (if any). -> DENIED

# IMPROVED IMPLEMENTATION PLAN (Phase 3.5 & 4 Focus)

## Phase 3.5: AI Discipline & Strategy Mode (DONE)

**Goal**: Split AI behavior into "Observer" (Default) and "Strategist" (Opt-in) to strictly enforce Phase 3 discipline and prevent advisory drift.

### 1. Data Model Changes
-   **Event Type**: `STRATEGY` type implemented.
    -   *Rule*: `STRATEGY` events are excluded from future signals/embeddings.

### 2. Backend Logic (`/api/chat`)
-   **Implemented**: `mode` param (`observer` | `strategy`).
-   **Observer Mode (Default)**: Strict "Reflect/Summarize" only. Guardrails applied.
-   **Strategy Mode (Opt-in)**: Speculative prompt with structural requirements (Grounded/Options/Assumptions).

### 3. Frontend UX (`ThinkingSurface`)
-   **Implemented**: Strategy Toggle, Dynamic Header, Visual Tint.

---

## Phase 4: Supervised Agency (UPCOMING)
*To be detailed after Phase 3.5 validation.*

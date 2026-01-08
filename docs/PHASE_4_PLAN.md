# IMPROVED IMPLEMENTATION PLAN

## Phase 3: Lumen (DONE)
- Contexts, Split View, Stateless AI.
- [x] Verified.

## Phase 3.5: AI Discipline & Strategy Mode (DONE)
- Observer Mode (Strict).
- Strategy Mode (Grounded/Options/Assumptions).
- [x] Verified.

## Phase 4: Signals (Passive Observation) (IN PROGRESS)
**Goal**: Prepare the system to observe safely before it ever speaks.

### Step 4.0: Signal Foundation (DONE)
- **Data Model**: `Signal`, `SignalEvidence` (Append-only).
- **Logic**: Strict exclusions (User CAPTURE only).
- **Detector**: `scripts/detect-repetition.ts` (Cluster > Threshold).
- **Verification**: `scripts/retest-phase-4.ts` confirmed detection of loop "Must finish the report".

### Step 4.1: Silent Validation (ACTIVE)
- **Status**: System is observing.
- **Action**: Manual inspection via `scripts/inspect-signals.ts`.
- **Duration**: 3-5 Days.
- **Next**: Phase 4.2 (UI Surfacing) AFTER validation.

## Phase 5: Audio Capture (PLANNED)
**Goal**: Raw cognition capture via immutable audio + derived transcription.

### 5.1 Data Model
- **Event Types**:
    - `AUDIO`: `{ url: string, duration: number, mimeType: string }`
    - `TRANSCRIPT`: `{ text: string, sourceEventId: string, confidence: number }`
- **Invariant**: Audio is Truth. Transcript is Derived.

### 5.2 API Layer
- `POST /api/audio/upload`:
    - Receives `FormData` (file).
    - Saves locally to `public/uploads` (MVP).
    - Creates `AUDIO` event immediately.
    - Triggers Transcription (Groq/Whisper).
    - Creates `TRANSCRIPT` event linked to Audio.

### 5.3 UI Layer
- **Input**:
    - New `AudioRecorder` component in `UniversalInput`.
    - Simple "Mic" button.
    - Recording state: "Recording... [00:00]".
    - Stop -> Auto-send. No edit.
- **Feed**:
    - `TimelineFeed`: Handle `AUDIO` and `TRANSCRIPT` types.
    - Audio: HTML5 `<audio>` player (styled).
    - Transcript: Toggleable text block with disclaimer "Derived from audio".

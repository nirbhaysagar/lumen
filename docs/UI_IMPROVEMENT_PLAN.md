# UI/UX Improvement Plan: "Premium Cognitive Surface"

**Goal**: Transform the interface from "Basic MVP" to a "Refined Thinking Tool" without adding new features (maintaining Phase 4 Silence).

## 1. Typography Upgrade
-   **Current**: System fonts (Arial/Helvetica).
-   **New**: **Inter** (via `next/font/google`).
-   **Why**: Improves readability and feels significantly more modern/premium.

## 2. Refined Color System
-   **Current**: Pure Black `#111`, Pure White `#fff`, Generic Grey `#666`.
-   **New**: **Zinc/Slate Palette**.
    -   Background: `#fdfdfd` (Warm white) or `#fafafa`.
    -   Text: `#18181b` (Zinc-900), `#52525b` (Zinc-600).
    -   Borders: `#e4e4e7` (Zinc-200).
    -   Accents: Retain Purple `#7b2cbf` for Strategy, but refine to a token.

## 3. "Thinking Surface" Polish
-   **Message Bubbles**:
    -   Current: Plain text blocks.
    -   New: Subtle distinct backgrounds for "You" vs "System". 
    -   *Constraint*: Keep it minimal. No heavy chat bubbles. Just subtle layout or tint differentiation.
-   **Input Area**:
    -   Current: Bordered box.
    -   New: Floating "Omnibar" with subtle shadow and glass blur effect.
-   **Strategy Mode**:
    -   Enhance the transition. When active, the entire container gets a subtle deep purple glow or border accent.

## 4. Micro-Interactions
-   **Message Entry**: Fade-in + Slide-up animation.
-   **Mode Toggle**: Smooth color transition.
-   **Buttons**: Hover states with scale/lighten effects.

## 5. Layout Clarity
-   Increase whitespace between messages (`gap: 32px`).
-   Center the content with a slightly tighter text column for better reading measure (65ch).

---

## Execution Constraints
-   **No Signal UI**: Do NOT reveal the Phase 4 signals.
-   **Code Only**: No dependencies on external CSS frameworks (Tailwind is not installed, using CSS Modules or globals).
    -   *Note*: Project seems to use Vanilla CSS / Inline styles currently. I will stick to that to avoid build config hell, or introduce a simple CSS Module if needed. CSS Variables in `globals.css` is the best path.

# JustCook Visual Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild JustCook's core pages into the approved "绘本品牌风" visual system while keeping all ordering, login, dashboard, and feedback flows unchanged.

**Architecture:** Keep the business and route structure intact and concentrate changes in presentation. Build a shared visual system in `globals.css`, update the app font pairing in `layout.tsx`, then refactor each page's markup so the new tokens and component styles can express a brighter frontstage and a more restrained backstage.

**Tech Stack:** Next.js App Router, React 19, TypeScript, global CSS, Vitest, Testing Library

---

## File Map

- Modify: `src/app/layout.tsx`
  Responsibility: swap to a rounder display font + readable body font that match the approved brand direction.
- Modify: `src/app/globals.css`
  Responsibility: define the new global tokens, backgrounds, card system, buttons, fields, responsive rules, and page-specific utility classes.
- Modify: `src/features/home/home-page-view.tsx`
  Responsibility: reshape the home page into the new frontstage composition with hero, action area, sticker-like dish cards, and friendlier feedback section.
- Modify: `src/app/cook/page.tsx`
  Responsibility: refactor the dashboard into grouped work panels that reuse the same brand system with reduced decoration.
- Modify: `src/app/feedback/[sessionId]/page.tsx`
  Responsibility: convert the feedback flow into lighter evaluation cards with clearer score affordances.
- Modify: `src/app/cook/dishes/[dishId]/page.tsx`
  Responsibility: regroup the long edit form into clearer sections using the new form layout.
- Modify: `src/app/cook/login/page.tsx`
  Responsibility: turn the login page into a branded entry screen aligned with the dashboard.
- Test: `src/features/home/home-page.test.tsx`
  Responsibility: extend coverage so the refactored home view still exposes the expected empty-state and primary interactive text.

## Task 1: Protect the Home Page Refactor with Tests

**Files:**
- Modify: `src/features/home/home-page.test.tsx`

- [ ] **Step 1: Write a failing test for the new home empty-state structure**

Add assertions for the new frontstage copy that should survive the redesign, such as the main heading and the empty-state fallback.

```tsx
expect(screen.getByRole("heading", { name: "家里人点菜，我来开火。" })).toBeInTheDocument();
expect(screen.getByText("当前暂无可点餐次")).toBeInTheDocument();
```

- [ ] **Step 2: Run the targeted test to verify it fails**

Run: `npm test -- src/features/home/home-page.test.tsx`

Expected: FAIL because the current markup does not yet expose the new copy/structure.

- [ ] **Step 3: Update the home page view to satisfy the new assertions**

Implement the refactor in `src/features/home/home-page-view.tsx` while preserving the empty-state behavior.

- [ ] **Step 4: Re-run the targeted test to verify it passes**

Run: `npm test -- src/features/home/home-page.test.tsx`

Expected: PASS

## Task 2: Build the Shared Visual System

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Update the app font pairing**

Replace the current font choices with a friendlier rounded title font and a cleaner body font that still reads well in forms.

- [ ] **Step 2: Rebuild the global tokens in CSS**

Add the approved palette, spacing rhythm, border radii, shadows, focus treatments, and background layers in `:root`.

- [ ] **Step 3: Replace the old glass-board component styles**

Refactor shared classes such as `.shell`, `.hero-panel`, `.section-card`, `.pill`, `.primary-button`, `.field`, `.dish-card`, `.feedback-card`, and responsive breakpoints so they match the new brand system.

- [ ] **Step 4: Add page-aware utility classes needed by the refactored markup**

Create classes for the new hero summary blocks, sticker grids, grouped form sections, dashboard panels, and evaluation cards without touching the data layer.

- [ ] **Step 5: Run lint on the untouched CSS/TS surface**

Run: `npm run lint`

Expected: PASS

## Task 3: Refactor the Frontstage Pages

**Files:**
- Modify: `src/features/home/home-page-view.tsx`
- Modify: `src/app/feedback/[sessionId]/page.tsx`

- [ ] **Step 1: Refactor the home page structure**

Reshape the home page into:

1. Branded hero with meal status summary
2. Main order area with clearer name/note form rhythm
3. Sticker-like dish selection cards with stronger checked state
4. Softer completed-session feedback area

- [ ] **Step 2: Refactor the feedback page structure**

Wrap each dish review flow in a clearer evaluation card with better score prominence and lighter supporting copy.

- [ ] **Step 3: Run the targeted home test again**

Run: `npm test -- src/features/home/home-page.test.tsx`

Expected: PASS

## Task 4: Refactor the Backstage Pages

**Files:**
- Modify: `src/app/cook/page.tsx`
- Modify: `src/app/cook/dishes/[dishId]/page.tsx`
- Modify: `src/app/cook/login/page.tsx`

- [ ] **Step 1: Restructure the cook dashboard into clearer work zones**

Keep the same forms and actions, but group the page into readable panels and calmer information blocks.

- [ ] **Step 2: Restructure the dish editor into grouped long-form sections**

Preserve every field, but give the page stronger sectioning and a better reading rhythm.

- [ ] **Step 3: Turn the login page into a branded but restrained backstage entry**

Keep the passcode flow unchanged while making the page visually connected to the rest of the app.

- [ ] **Step 4: Run lint after the page refactors**

Run: `npm run lint`

Expected: PASS

## Task 5: Full Verification

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Modify: `src/features/home/home-page-view.tsx`
- Modify: `src/app/cook/page.tsx`
- Modify: `src/app/feedback/[sessionId]/page.tsx`
- Modify: `src/app/cook/dishes/[dishId]/page.tsx`
- Modify: `src/app/cook/login/page.tsx`
- Test: `src/features/home/home-page.test.tsx`

- [ ] **Step 1: Run the focused test suite**

Run: `npm test -- src/features/home/home-page.test.tsx`

Expected: PASS

- [ ] **Step 2: Run the full test suite**

Run: `npm test`

Expected: PASS

- [ ] **Step 3: Run production build verification**

Run: `npm run build`

Expected: PASS

- [ ] **Step 4: Manually review the main routes in the browser**

Check `/`, `/cook/login`, authenticated `/cook`, `/cook/dishes/[dishId]`, and `/feedback/[sessionId]` for:

1. no horizontal scroll on mobile widths
2. clear checked/focus states
3. frontstage/backstage style separation
4. unchanged core interactions

## Notes

- Current workspace is not a Git repository, so commit steps are intentionally omitted.
- Current session rules do not allow spawning subagents without explicit user request, so plan-review and execution will be handled inline in this session.

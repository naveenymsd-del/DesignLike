import type { PromptEntry } from "@/types/catalog";

export const mobileBankingOnboarding: PromptEntry = {
  slug: "mobile-banking-onboarding",
  title: "Mobile banking app onboarding",
  summary: "Design and build a reassuring, regulation-aware onboarding flow for a mobile bank: account type, identity, verification and first deposit.",
  category: "prompts",
  style: ["Trustworthy", "Friendly", "Mobile-first"],
  industry: ["Fintech", "Banking"],
  targetTools: ["Claude Code", "Cursor", "ChatGPT", "Codex"],
  stack: ["React", "TypeScript", "Tailwind CSS", "Zod"],
  difficulty: "intermediate",
  tier: "free",
  instructions:
    "Use in Claude Code, Cursor or Codex to build a clickable web prototype, or in ChatGPT to get the flow, copy and screen specs first. Change the bank name and country under Project context; the prompt keeps the identity check as a mocked step so nothing real is collected.",
  expectedOutput:
    "A mobile-first, seven-step onboarding prototype with progress, validation, save-and-resume, accessible form patterns and complete microcopy, plus a flow diagram and a list of the compliance questions your team must answer before launch.",
  sections: [
    {
      heading: "Role",
      body: `You are a product designer and frontend engineer who has shipped onboarding for regulated financial products. You balance conversion with trust: every question you ask has a reason the user can see, and every step can be resumed.`,
    },
    {
      heading: "Objective",
      body: `Build a mobile onboarding flow for a new digital bank that takes a new user from the welcome screen to an opened account with a first deposit, in under five minutes for most people. The flow must feel calm, explain why each piece of information is needed, and never lose the user's progress.

This is a prototype. Identity verification and document capture are mocked; do not integrate any real identity, credit or payment provider, and do not store personal data anywhere except in memory or sessionStorage for the demo.`,
    },
    {
      heading: "Project context",
      body: `Bank name: Harbour (replace with yours).
Country: United Kingdom (replace; adjust address and ID formats accordingly).
Account: a free current account with an optional savings pot.
Audience: adults 18 and over, many switching from a traditional bank, some with low confidence using finance apps.

Steps:
1. Welcome: value proposition in one sentence, "Open an account" and "I already have an account".
2. Phone number and one-time code (mocked; any 6 digits pass, "000000" fails to demonstrate the error state).
3. About you: legal name, date of birth, home address with postcode lookup (mocked list).
4. Account choice: current account, optional savings pot toggle, with plain-language differences.
5. Identity check: choose a document, mocked capture screen, then a mocked selfie step with a "checking" state.
6. Review and agree: summary with edit links per section, terms and privacy summaries in plain English with links to the full documents.
7. First deposit: choose an amount (suggested chips 20, 50, 100 or custom), then a success screen with the account details and next steps.`,
    },
    {
      heading: "Visual direction",
      body: `Reassuring and bright, not corporate. Background #F7F5F0 (warm paper), surface #FFFFFF, text #15202B, secondary text #56616D, primary action deep teal #0F6E68 with white text (contrast above 5:1), accent sun #FFC857 used for small celebratory moments only, error #B42318, success #087443. Rounded but grown-up: 14px radius on cards and inputs, 999px on chips. One simple line illustration style for the welcome and success screens, no stock photography.`,
    },
    {
      heading: "Layout & page structure",
      body: `- Design for a 390 by 844 viewport first; centre a 420px max-width column on larger screens with the page background visible around it.
- Each step screen: top bar with Back button and a step progress indicator ("Step 3 of 7" in text plus a segmented bar), a heading that asks one question ("What's your home address?"), a one-line reason under it ("We need this to confirm your identity. We won't send you post."), the fields, and a bottom-anchored primary button that stays above the keyboard.
- Primary button text describes the action: "Send code", "Continue", "Start identity check", "Open my account", "Add money".
- A "Save and finish later" link on steps 3 to 6.`,
    },
    {
      heading: "Components",
      body: `- StepLayout with progress, back and sticky action area.
- OTP input: six separate boxes that behave as one field (one input with autocomplete="one-time-code" visually split), paste support, auto-advance, a resend link with a 30-second countdown.
- Date of birth: three labelled inputs (day, month, year) with inputmode="numeric", not a date picker.
- Address lookup: postcode input, "Find address" button, a list of results as radio options, and an "Enter address manually" fallback.
- Choice cards for account type: radio inputs styled as cards with title, two-line description and a "What's included" disclosure.
- Document picker: radio cards (passport, driving licence, national ID card) with icons.
- Review list: grouped definition lists with "Change" links that return to the step and then back to review.
- Amount chips and a currency input.
- Inline alert component for errors and info, with icon and text.`,
    },
    {
      heading: "Typography system",
      body: `One friendly sans (for example Figtree or system-ui). Scale: 28px/34px weight 650 for step headings, 17px/24px for body and inputs (17px avoids iOS zoom on focus), 15px/22px for reasons and hints, 13px/18px for legal captions. Numbers in tabular figures for amounts and codes.`,
    },
    {
      heading: "Interaction",
      body: `- Validate on blur and on submit, never on every keystroke. Messages say what is wrong and how to fix it: "Enter a date of birth in the past, for example 27 3 1990".
- Under-18 date of birth shows a kind stop screen explaining eligibility.
- Progress is saved to sessionStorage after each step; reopening the prototype offers "Continue where you left off".
- The identity "checking" state lasts 2.5 seconds with an explanation of what is happening, then succeeds; a query param ?id=fail shows the failure path with a "Try again" and "Use a different document" option.
- Back never clears entered data.`,
    },
    {
      heading: "Animation sequence",
      body: `- Step transitions: the new step slides in 24px from the right with opacity 0 to 1 over 260ms cubic-bezier(0.2, 0.8, 0.2, 1); going back mirrors the direction.
- Progress bar segment fills over 300ms.
- Success screen: a single check mark draws over 500ms, then the account details fade in after 150ms. No confetti.
- Under prefers-reduced-motion, steps change with a 120ms cross-fade and the check mark appears without drawing.`,
    },
    {
      heading: "Accessibility",
      body: `- On each step change, move focus to the step heading and announce "Step 3 of 7: About you".
- Every input has a visible label; hints and errors are tied with aria-describedby; an error summary at the top of the step on submit links to each invalid field.
- Correct autocomplete tokens: tel, given-name, family-name, bday-day, bday-month, bday-year, postal-code, address-line1.
- Touch targets at least 44 by 44 px; text resizes to 200% without loss.
- Do not use time limits except the resend countdown, which never blocks continuing.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- React with TypeScript strict and Tailwind; one route per step or a single route with a step state machine (prefer a typed reducer).
- Zod schemas per step, shared between validation and the review summary.
- No real network calls; mock services live in one module with artificial delays.
- No analytics or tracking scripts.`,
    },
    {
      heading: "Expected deliverables",
      body: `1. The working prototype with all seven steps, error paths and save-and-resume.
2. A flow diagram (Mermaid) including failure and exit paths.
3. A microcopy table: screen, heading, reason line, button, error messages.
4. A list of open compliance questions for the team (for example: which identity provider, data retention period, required disclosures), clearly marked as questions, not answers.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- A first-time user can complete the happy path in under two minutes in the prototype.
- Every question has a visible reason line.
- Refreshing on any step restores progress.
- All error paths are reachable via the documented test inputs.
- Screen reader users hear the step change and error summaries.
- No personal data leaves the browser.`,
    },
  ],
  poster: "mobile-banking-onboarding",
  version: 1,
  updatedAt: "2026-12-09T09:00:00.000Z",
};

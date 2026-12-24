/**
 * Reusable section templates. `{{token}}` placeholders are filled by
 * composePrompt from the selected options. Templates are plain data so they can
 * be seeded into a prompt_templates table unchanged.
 */

export interface SectionTemplate {
  key: string;
  heading: string;
  body: string;
}

export const sectionTemplates: SectionTemplate[] = [
  {
    key: "role",
    heading: "Role",
    body: `{{aiRole}} You care about typography, accessibility and performance as much as visual polish, and you make decisions a design lead would sign off on.

{{aiWorkflow}}`,
  },
  {
    key: "objective",
    heading: "Objective",
    body: `Design and build a {{websiteTypeLower}} for {{industrySubject}}. The visitor should understand what is offered within five seconds and be able to take the primary action ("{{primaryAction}}") without hunting for it.

Success means: a distinctive, considered visual identity in the {{styleLower}} direction, real structure and copy direction instead of lorem ipsum, and code another engineer could maintain.`,
  },
  {
    key: "context",
    heading: "Project context",
    body: `- Audience: {{audience}}
- Copy direction: {{copyDirection}}
- Trust signals to include: {{trustSignals}}
- Any names, numbers, quotes or logos you invent are placeholders. Mark them clearly in code comments and never present them as real.`,
  },
  {
    key: "visual",
    heading: "Visual direction",
    body: `{{styleDirection}}

- Corner radius: {{radius}}
- Theme: {{themeInstruction}}
- Avoid generic template tropes: no stock gradient blobs, no identical three-card rows on every section, no ALL-CAPS tracked eyebrow labels, no arrows appended to button text.`,
  },
  {
    key: "layout",
    heading: "Layout & page structure",
    body: `{{layoutStructure}}

Pages and sections:
{{pages}}`,
  },
  {
    key: "components",
    heading: "Components",
    body: `Build these as reusable components with every state designed (default, hover, focus-visible, active, disabled, loading, error, empty where relevant):

{{components}}

Primary button label: "{{primaryAction}}". Button copy is sentence case and says exactly what happens.`,
  },
  {
    key: "typography",
    heading: "Typography system",
    body: `{{typeFamilies}}

- Scale: {{typeScale}}
- {{typeDetails}}
- Define the scale as CSS custom properties (--text-xs through --text-display) and use them everywhere; no ad-hoc font sizes.`,
  },
  {
    key: "colour",
    heading: "Colour",
    body: `Define these as CSS custom properties and reference them through utilities; do not hardcode hex values in components.

{{paletteBlock}}

Body text must reach at least 4.5:1 contrast on its surface and large text 3:1. The accent is reserved for actions and key emphasis, never for long passages of text.`,
  },
  {
    key: "interaction",
    heading: "Interaction",
    body: `{{interaction}}

- Every interactive element is a real button or link with a visible focus ring (2px accent outline, 2px offset).
- Forms validate on blur and on submit, show inline errors that say what happened and how to fix it, and move focus to the first invalid field.`,
  },
  {
    key: "animation",
    heading: "Animation sequence",
    body: `Intensity: {{animationLabel}}.

{{animationSequence}}

Respect prefers-reduced-motion: replace movement with an instant or opacity-only change, and stop any looping animation.`,
  },
  {
    key: "responsive",
    heading: "Responsive behaviour",
    body: `Device priority: {{deviceLabel}}.

{{responsive}}`,
  },
  {
    key: "accessibility",
    heading: "Accessibility",
    body: `Target WCAG 2.2 AA.

- Landmarks: header, nav, main, footer; one h1 per page; headings in order.
- A skip link is the first focusable element.
- Keyboard: everything reachable and operable in a logical order; menus and dialogs trap focus while open and return it on close; Escape closes them.
- Images have meaningful alt text, or empty alt when decorative.
- Status changes (form submitted, item added) are announced through an aria-live region.
- Never convey meaning by colour alone; pair it with text or an icon.`,
  },
  {
    key: "tech",
    heading: "Technology & implementation constraints",
    body: `Stack: {{stack}}.

{{constraints}}
- Performance budget: Largest Contentful Paint under 2.5s on a mid-range phone, total JavaScript under 120KB gzipped on content pages, Cumulative Layout Shift under 0.05.`,
  },
  {
    key: "deliverables",
    heading: "Expected deliverables",
    body: `- {{frameworkDeliverables}}
- A short design note (in the README) explaining the palette, type scale and layout decisions.
- A list of every placeholder (copy, data, imagery) that must be replaced before launch.`,
  },
  {
    key: "acceptance",
    heading: "Acceptance criteria",
    body: `- The {{websiteTypeLower}} renders without errors and passes type checking and linting.
- The primary action "{{primaryAction}}" is visible without scrolling at 375px and 1440px.
- All colour pairs used for text meet the contrast targets above.
- The full journey can be completed with a keyboard alone, with focus always visible.
- With reduced motion enabled, no element moves more than a fade.
- No horizontal scrolling at 320px; no layout shift when fonts load.
- No lorem ipsum; every placeholder is listed in the README.`,
  },
];

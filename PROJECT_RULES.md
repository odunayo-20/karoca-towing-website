# Project Rules — Karoca Transporti Website

These rules define the engineering standards for this repository. They apply to every contributor, human or AI.

**Keywords:** MUST and MUST NOT are mandatory. SHOULD and SHOULD NOT are the default; deviate only with a stated reason in the PR or commit message.

---

## 1. Principles

1. **Simplest correct solution.** Prefer the least complex implementation that meets the requirement.
2. **Consistency over preference.** Follow the existing architecture, naming, and conventions. Change them deliberately, not incidentally.
3. **Real content only.** This is a business website. Every claim shown to customers must be true and verifiable.
4. **Understood code only.** Do not commit code you cannot explain, whoever or whatever wrote it.

---

## 2. Framework & Stack

- This project uses a Next.js version with breaking changes from older releases. Before writing framework-level code (routing, data fetching, caching, config), you MUST read the relevant guide in `node_modules/next/dist/docs/` and heed deprecation notices. See `AGENTS.md`.
- Use the libraries already in `package.json` for their intended purpose:

| Concern | Library |
| --- | --- |
| Forms | `react-hook-form` with `@hookform/resolvers` |
| Validation | `zod` (shared by client and server) |
| Database | `drizzle-orm` with `@neondatabase/serverless` |
| Email | `resend` |
| Client data fetching | `@tanstack/react-query` |
| Styling | Tailwind CSS, `clsx`, `tailwind-merge`, `class-variance-authority` |
| Icons | `lucide-react` |
| Notifications | `sonner` |
| Animation | `motion` |

- You MUST NOT add a dependency without checking that it is maintained, widely used, and not already covered by an existing package. State the reason in the PR.
- You MUST NOT use deprecated APIs or obsolete syntax.

---

## 3. Code Quality & Architecture

- Components and functions MUST have a single, clear responsibility. Split by responsibility, not by line count.
- Logic MUST NOT be duplicated. Extract shared logic once it is used in a second place.
- You MUST NOT put the application's logic in one file or component.
- You MUST NOT add abstractions, folders, or files without a current need. Do not build for hypothetical future requirements.
- Naming MUST be consistent: `PascalCase` for components, `camelCase` for variables and functions, and one convention for file names across the project.
- TypeScript MUST be used with strict typing. You MUST NOT use `any` or `@ts-ignore` without a written justification.
- Dead code, unused imports, and commented-out code MUST NOT be committed.

---

## 4. UI/UX & Design

The design must reflect a towing company: fast to scan, trustworthy, and usable under stress on a phone.

- **Mobile first.** Layouts MUST work at small viewports first. The primary actions (call, request a tow) MUST be reachable without scrolling or hunting.
- **Design tokens.** Colors, spacing, type scale, radii, and shadows MUST come from a defined set in the Tailwind theme (`app/globals.css`). You MUST NOT use arbitrary one-off values.
- **Consistency.** Buttons, inputs, and cards MUST share variants and sizes through reusable components.
- **Restraint.** You SHOULD NOT use decorative gradients, glassmorphism, or heavy visual effects. Animation MUST serve usability (feedback, orientation) and respect `prefers-reduced-motion`.
- **Icons.** Use `lucide-react` only. Each icon MUST communicate its action or meaning. Emojis MUST NOT replace icons.
- **Originality.** You MUST NOT ship generic template layouts, sparkle or "AI" decoration, or repeat the same card grid for every section. Section structure should follow the content.
- **Usability over appearance.** A design that looks polished but is harder to use MUST be rejected.

---

## 5. Content Integrity

- You MUST NOT publish fabricated statistics, testimonials, reviews, certifications, licenses, service areas, response times, or prices.
- You MUST NOT ship placeholder text (lorem ipsum, "Your text here", dummy phone numbers or addresses) to production.
- Imagery MUST relate to the business. You SHOULD use real photos of the fleet and team where available, and SHOULD NOT rely on stock photography.
- Business facts (phone, address, hours, service areas) MUST live in one source of truth and be referenced, not copied.

---

## 6. Backend & Data

- **Validation.** All input MUST be validated on the server with Zod. Client-side validation is for UX only and is never trusted.
- **Secrets.** API keys and credentials MUST live in environment variables and MUST NOT be exposed to client code. Only variables intentionally prefixed `NEXT_PUBLIC_` may reach the browser, and they MUST NOT be secret. `.env*` files MUST NOT be committed.
- **Authentication & authorization.** Any protected route or action MUST verify identity and permission on the server. Passwords MUST be hashed with a modern algorithm (for example Argon2 or bcrypt) and MUST NOT be stored or logged in plain text.
- **API responses.** Return only the fields the client needs. You MUST NOT return sensitive data, internal IDs without need, or raw error objects.
- **Database schema.** Schema changes MUST be made through Drizzle migrations. Consider existing data before every change. Tables, relations, and columns MUST be justified by a requirement. Add indexes and constraints (unique, not-null, foreign keys) where queries and integrity require them.
- **Queries.** Avoid N+1 queries, unbounded result sets, and repeated identical queries within one request.
- **Business logic.** Pricing, rules, and thresholds MUST NOT be hardcoded in components. Keep them in a dedicated, server-side location.
- **Contact forms and email.** Submission endpoints MUST be rate-limited and protected against spam and abuse. Email content MUST NOT include more customer data than needed.

---

## 7. Reliability, Security & Performance

- Every async operation MUST handle failure. Every screen with data MUST define **loading, empty, error, and success** states.
- Users MUST see clear, actionable error messages. Stack traces, SQL errors, and system details MUST NOT reach the client. Log details on the server only.
- You MUST NOT make redundant network requests. Use caching and `@tanstack/react-query` deliberately.
- **Accessibility (WCAG 2.2 AA is the target).** Use semantic HTML, keyboard-operable controls with visible focus, labeled form fields, sufficient color contrast, and descriptive `alt` text. Phone links MUST use `tel:`.
- **Performance.** Use `next/image` and `next/font`, avoid shipping unused client JavaScript, and prefer Server Components unless interactivity requires a Client Component. Pages SHOULD meet Core Web Vitals "good" thresholds.
- **SEO and local discovery.** Pages MUST have accurate titles, meta descriptions, and, where applicable, structured data (for example `LocalBusiness`) that matches real business information.
- Features MUST be designed with growth in mind, but you MUST NOT over-engineer for scale you do not have.

---

## 8. Workflow & AI Collaboration

### For all contributors
- Work in small, focused changes. One task per commit or PR. Unrelated changes MUST NOT be bundled.
- Before committing, you MUST review the full Git diff.
- Before a change is considered done:
  - `npm run lint` passes with no errors or new warnings.
  - `npx tsc --noEmit` reports no type errors.
  - `npm run build` succeeds.
  - The change was exercised manually in the browser, including mobile width and failure paths. The browser console is free of errors.
- Commit messages MUST describe what changed and why.

### For AI-assisted work
- Instructions to AI MUST state the expected outcome, the files in scope, and the constraints. Large features MUST be broken into steps, not requested in one prompt.
- AI MUST NOT invent API endpoints, database fields, environment variables, or existing features. If something is unknown, verify it in the codebase or ask.
- AI MUST NOT modify files outside the task's scope or rewrite working code without a stated reason.
- AI-generated code MUST be reviewed with the same rigor as human code. **Security-sensitive code** (authentication, authorization, payments, input handling, database access) requires explicit line-by-line review.
- Do not accept a suggestion without questioning the approach. Ask for alternatives when the design is unclear.
- AI MUST report errors, failing checks, limitations, and incomplete work honestly. It MUST NOT claim something works unless it was verified.

---

## 9. Definition of Done

A task is complete only when all of the following are true:

- [ ] It satisfies the stated requirement and nothing unrelated was changed.
- [ ] It follows the existing architecture and naming conventions.
- [ ] Input is validated on the server, and no secrets are exposed.
- [ ] Loading, empty, error, and success states are handled.
- [ ] It works on mobile and meets the accessibility baseline.
- [ ] Lint, type check, and build pass, and the console is clean.
- [ ] The Git diff has been reviewed.
- [ ] No placeholder or fabricated content remains.

---

## Golden Rule

AI accelerates development; it does not lower engineering standards. Every line in this repository MUST be understandable, maintainable, secure, tested, and relevant to the business it serves.

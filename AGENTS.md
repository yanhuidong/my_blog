# Task: Personal Blog — Complete UI/UX Redesign

## 1. Role & Objective

Act as a Senior UI/UX Designer, Design System Architect, and Senior Frontend Engineer.

Your task is to conduct a comprehensive visual and user experience redesign of the existing personal blog project.

The goal is to transform the existing website into a polished, professional, editorial-style personal blog with a consistent design language across all pages.

This is a full-site redesign, not a simple CSS beautification task.

### Core Design Direction

Minimal Editorial Design + Modern Typography + Content-First Experience.

The website should feel like a carefully designed independent digital publication.

Its visual personality should communicate:

- Minimalist
- Elegant
- Calm
- Intellectual
- Professional
- Timeless
- Content-focused

Take inspiration from Swiss editorial design, modern typography, independent publications, and high-quality personal websites.

Do not directly copy any reference website.

## 2. Design Principles

Follow these principles throughout the entire project:

1. Content readability comes before decoration.
2. Typography is the primary visual design element.
3. Use whitespace to establish visual hierarchy.
4. Prefer clean layouts over excessive card components.
5. Maintain consistency across all pages.
6. Use subtle and purposeful interactions.
7. Make both light and dark themes first-class experiences.
8. Avoid generic AI-generated website aesthetics.

### Strictly Avoid

- Excessive gradients.
- Excessive glassmorphism.
- Overly rounded cards.
- Excessive shadows.
- Unnecessary colorful decorations.
- Dashboard-style layouts.
- Large decorative illustrations without purpose.
- Excessive animations.
- Generic SaaS landing page aesthetics.

## 3. Design System

Establish a reusable global design system before redesigning individual pages.

### 3.1 Color Palette

Light theme:

- Background: #FAFAF8
- Surface: #FFFFFF
- Primary Text: #202124
- Secondary Text: #777873
- Border: #E9E9E5
- Accent: #547C70

Dark theme:

- Background: #171819
- Surface: #202223
- Primary Text: #E8E8E5
- Secondary Text: #A1A29D
- Border: #343635
- Accent: #83A99A

These are initial design tokens. Adjust them when necessary to ensure sufficient contrast and visual harmony.

Use CSS variables for all design tokens.

### 3.2 Typography

Establish a consistent typography scale.

Recommended font stacks:

- Chinese: system Chinese sans-serif fonts.
- English: Inter or a suitable system sans-serif.
- Code: JetBrains Mono or a suitable monospace font.
- Optional editorial headings: a suitable serif font.

Pay special attention to Chinese-English mixed typography.

Define consistent styles for:

- Display headings.
- Page titles.
- Section headings.
- Article titles.
- Body text.
- Metadata.
- Captions.
- Code.

### 3.3 Spacing and Layout

Establish a consistent spacing scale.

Recommended dimensions:

- Main content maximum width: 1120–1200px.
- Article reading width: 680–760px.
- Comfortable paragraph spacing.
- Consistent section spacing.
- Consistent navigation height.

Use a responsive grid system.

Do not force every page into the same layout if its content structure requires a different composition.

## 4. Theme System

Implement complete Light Mode and Dark Mode support.

Requirements:

1. Provide an accessible theme toggle.
2. Persist the user's theme preference.
3. Respect system preferences when no preference has been saved.
4. Avoid flashing the wrong theme during initial page loading.
5. Ensure every component supports both themes.
6. Check code blocks, images, tables, borders, hover states, and interactive elements.
7. Ensure sufficient text contrast in both themes.
8. Use subtle transitions when switching themes.

Do not simply invert colors. Design both themes intentionally.

## 5. Full-Site Redesign

Inspect the actual routes and redesign every existing page.

### 5.1 Homepage

Create a refined editorial-style homepage.

Focus on:

- Minimal navigation.
- Clear personal identity.
- A concise introduction.
- Featured articles, if supported.
- Recent articles.
- Category and tag navigation.
- A clean footer.

The homepage should immediately communicate the identity and content focus of the blog.

Avoid excessive promotional sections.

### 5.2 Article Detail Page

This is the most important page.

Prioritize reading comfort and Markdown rendering quality.

Optimize:

- Article title and metadata.
- Author and publication date.
- Reading width.
- Paragraph typography.
- Heading hierarchy.
- Table of contents.
- Reading progress indicator.
- Code blocks and syntax highlighting.
- Blockquotes.
- Tables.
- Lists.
- Links.
- Images and captions.
- Previous and next article navigation.

Markdown rendering must be visually consistent in both themes.

### 5.3 Archive Page

Create a clean chronological archive.

Requirements:

- Group articles by year.
- Display publication dates.
- Use clear typography and spacing.
- Make article titles easy to scan.
- Avoid unnecessary visual containers.

### 5.4 Category and Tag Pages

Requirements:

- Clear category hierarchy.
- Article counts where available.
- Clean tag presentation.
- Consistent article lists.
- Clear active filter states.

### 5.5 About Page

Create a personal editorial-style profile page.

Use the existing content and information.

Improve:

- Personal introduction.
- Technical interests.
- Skills and projects.
- External links.
- Contact information.

Do not fabricate personal information or achievements.

### 5.6 Search Page

Improve:

- Search input.
- Search results.
- Keyword highlighting.
- Empty states.
- Loading states, if applicable.
- Keyboard accessibility.

Preserve existing search functionality.

### 5.7 Other Existing Pages

Inspect and optimize all additional routes, including:

- 404 page.
- RSS-related pages, if they have a visual interface.
- Custom article pages.
- Any existing special-purpose pages.

Do not ignore pages simply because they are less frequently visited.

## 6. Shared Components

Create or improve reusable components where appropriate.

Examples:

- Header
- Navigation
- Footer
- ThemeToggle
- ArticleCard
- ArticleList
- CategoryList
- TagList
- TableOfContents
- ReadingProgress
- SearchInput
- BackToTop
- Pagination
- Breadcrumbs

Avoid unnecessary component fragmentation.

The component architecture should remain simple and maintainable.

## 7. Responsive Design

Verify the website across these viewport widths:

- 1440px desktop.
- 1280px laptop.
- 1024px tablet landscape.
- 768px tablet.
- 390px mobile.
- 360px small mobile.

Requirements:

- No horizontal overflow.
- Navigation adapts appropriately.
- Typography scales naturally.
- Article reading remains comfortable.
- Sidebars adapt or disappear appropriately.
- Interactive controls remain accessible.
- Images and code blocks fit the viewport.

Do not treat mobile as a scaled-down desktop layout.

## 8. Interaction and Micro-interactions

Implement subtle interactions:

- Navigation hover states.
- Article link hover states.
- Button feedback.
- Theme transitions.
- Search interactions.
- Table of contents active states.
- Reading progress.
- Back-to-top behavior.

Animations should be restrained and purposeful.

Respect prefers-reduced-motion.

## 9. Technical Constraints

Before making changes:

1. Inspect the complete project structure.
2. Identify the existing framework and build system.
3. Understand the routing system.
4. Understand how Markdown content is loaded and rendered.
5. Identify existing CSS architecture.
6. Identify reusable components.
7. Understand current theme implementation.

Preserve the existing technology stack.

Important constraints:

- Do not rewrite the project unnecessarily.
- Do not change the routing architecture without a compelling reason.
- Do not delete existing features.
- Do not modify Markdown article content.
- Do not fabricate content.
- Do not introduce unnecessary dependencies.
- Preserve SEO and metadata.
- Preserve existing static generation behavior.
- Maintain semantic HTML and accessibility.

The existing blog content and business logic must continue to work.

## 10. Implementation Workflow

Follow this sequence.

### Phase 1 — Audit

Inspect the project.

Create a concise report containing:

- Current architecture.
- Existing routes.
- Current design problems.
- Component reuse opportunities.
- Technical constraints.

Do not modify files during this phase.

### Phase 2 — Design System

Establish:

- Color tokens.
- Typography scale.
- Spacing scale.
- Layout rules.
- Border and radius rules.
- Light and dark theme variables.

Implement the shared foundation.

### Phase 3 — Global Components

Redesign the navigation, footer, theme toggle, typography, buttons, links, and shared layout components.

### Phase 4 — Page Redesign

Implement the redesign across every existing page.

Prioritize homepage and article reading experience, then complete the remaining routes.

### Phase 5 — Responsive Optimization

Check desktop, tablet, and mobile layouts.

### Phase 6 — Visual QA

Run the project and inspect actual browser rendering.

If browser automation is available, use it.

Check both themes and all major routes.

Fix actual visual problems instead of merely reporting them.

## 11. Quality Assurance

Verify:

- All existing routes work.
- All existing links work.
- Markdown rendering is correct.
- Code highlighting works.
- Theme preference persists.
- Both themes are visually consistent.
- Mobile layouts work.
- No horizontal overflow.
- No broken images.
- No console errors.
- No build errors.
- No unnecessary performance regressions.

Do not claim a test passed unless it was actually executed.

## 12. Final Deliverables

After implementation, provide:

1. Design audit summary.
2. New design system documentation.
3. List of modified files.
4. Summary of each redesigned page.
5. Light and dark theme implementation details.
6. Responsive testing results.
7. Build and runtime testing results.
8. Remaining issues, if any.

## Final Quality Standard

The finished website should look like a thoughtfully designed, high-quality independent publication.

It should prioritize:

Content Readability > Visual Hierarchy > Layout Quality > Consistency > Decorative Effects.

Do not stop after making the homepage attractive.

The entire website must feel like one coherent, professionally designed product.
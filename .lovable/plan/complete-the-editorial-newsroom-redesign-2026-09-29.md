# Complete the editorial newsroom redesign

## Outcome
Apply the selected modern newsroom direction across the public news experience without changing routes, content, authentication, admin tools, feeds, or existing behavior.

## Build
- Refine the article page into a cleaner editorial reading layout with a compact desktop share rail, safe mobile share dock, authentic social icons, calmer reactions/tags, and a stronger author/share ending.
- Improve phone readability for the breaking ticker, category labels, vertical/horizontal cards, lead carousel, and related-story grids.
- Simplify the header and mobile menu while retaining every linked category, search, account, login, and dashboard destination.
- Restyle category and search pages with lighter page headers, clearer filters/results, consistent cards, and polished loading/empty states.
- Tighten the four-column footer’s hierarchy and mobile stacking while preserving all existing links and contact content.
- Normalize shared spacing, borders, focus states, and reduced-motion behavior using the existing semantic color tokens and Noto Sans Devanagari system.

## Technical details
- Keep the current React routes, data hooks, Lovable Cloud integration, and business logic unchanged.
- Reuse existing design-system buttons and semantic tokens; red remains limited to breaking/urgent states.
- Verify current diagnostics, type safety, and desktop/mobile rendered layouts, including that fixed sharing controls never cover article text.

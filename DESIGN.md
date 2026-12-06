---
name: "RAS Connect"
description: "Existing purple brand with a calm, conventional superadmin workspace."
colors:
  brand: "#61116a"
  brand-deep: "#42004a"
  background: "#faf9fb"
  surface: "#ffffff"
  surface-soft: "#f4edf5"
  surface-strong: "#eadfeb"
  accent: "#98012e"
  ink: "#1d1820"
  muted: "#6f6672"
  line: "#e7e0e9"
  admin-canvas: "#f8f7fa"
  admin-rail: "#f1edf4"
  admin-nav-active: "#e5d9eb"
  admin-nav-hover: "#e8e0ed"
  admin-control-line: "#d8d0df"
  admin-field-line: "#dcd3e3"
  admin-focus: "#a17cae"
  admin-pending-bg: "#fff3d7"
  admin-pending-ink: "#805215"
  admin-published-bg: "#e7f4ee"
  admin-published-ink: "#24654a"
  admin-rejected-bg: "#faeaf0"
  admin-rejected-ink: "#9d2547"
  admin-danger-bg: "#fff5f6"
  admin-danger-ink: "#a1243d"
typography:
  admin-headline:
    fontSize: "26px"
    fontWeight: 750
    lineHeight: 1.25
    letterSpacing: "-.035em"
    fontFamily: "Manrope Variable, Manrope, sans-serif"
  admin-body:
    fontSize: "14px"
    lineHeight: 1.5
    fontFamily: "Manrope Variable, Manrope, sans-serif"
  admin-description:
    fontSize: "13px"
    lineHeight: 1.7
    fontFamily: "Manrope Variable, Manrope, sans-serif"
  admin-section-title:
    fontSize: "15px"
    fontWeight: 700
    fontFamily: "Manrope Variable, Manrope, sans-serif"
  admin-label:
    fontSize: "12px"
    fontWeight: 650
    fontFamily: "Manrope Variable, Manrope, sans-serif"
  admin-meta:
    fontSize: "11px"
    lineHeight: 1.5
    fontFamily: "Manrope Variable, Manrope, sans-serif"
rounded:
  admin-chip: "4px"
  admin-field: "5px"
  admin-button: "6px"
  admin-nav: "7px"
  admin-panel: "9px"
  admin-dialog: "10px"
spacing:
  admin-xs: "7px"
  admin-sm: "10px"
  admin-md: "14px"
  admin-lg: "18px"
  admin-panel: "24px"
  admin-page: "36px"
components:
  admin-button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.surface}"
    rounded: "{rounded.admin-button}"
    padding: "8px 14px"
    height: "40px"
    typography: "{typography.admin-label}"
  admin-button-primary-hover:
    backgroundColor: "{colors.brand-deep}"
    textColor: "{colors.surface}"
  admin-button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.admin-button}"
    padding: "8px 14px"
    height: "40px"
    typography: "{typography.admin-label}"
  admin-button-danger:
    backgroundColor: "{colors.admin-danger-bg}"
    textColor: "{colors.admin-danger-ink}"
    rounded: "{rounded.admin-button}"
    padding: "8px 14px"
  admin-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.admin-field}"
    padding: "10px"
  admin-nav-active:
    backgroundColor: "{colors.admin-nav-active}"
    textColor: "{colors.brand}"
    rounded: "{rounded.admin-nav}"
    padding: "10px 12px"
  admin-status-pending:
    backgroundColor: "{colors.admin-pending-bg}"
    textColor: "{colors.admin-pending-ink}"
    rounded: "{rounded.admin-chip}"
    padding: "4px 7px"
  admin-panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.admin-panel}"
    padding: "24px"
---

# Design System: RAS Connect

## Overview

**Creative North Star: "The Approval Desk"**

RAS Connect retains its existing purple identity and Manrope typography. Within `.superadmin-workspace`, the interface is a calm, conventional administrative desk: pale purple navigation, white working surfaces, compact sentence-case labels and explicit review actions. The user confirmed this direction and direct implementation in code.

Admin-prefixed tokens, layout patterns and components in this document apply only inside `.superadmin-workspace`. Existing public colors and fonts in `src/app/globals.css` remain authoritative; this is not a public-site redesign. The reviewed UI scope received a ship verdict. Final lint, TypeScript, five dashboard tests, production build and native HTTP/security route checks passed. No new shipping rasters are introduced; `.impeccable/review` screenshots are evidence only.

**Key Characteristics:**
- Purple brand with white working surfaces.
- Readable, compact lists and native controls.
- Status expressed in words and restrained semantic color.
- Focused editors and visible keyboard feedback.

## Colors

The inherited deep purple brand anchors a quiet neutral workspace, with semantic color reserved for decisions and publication state. Frontmatter is normative for exact color values.

### Primary

- **Brand Purple** (`brand`): primary actions, active navigation, links and input accents. **Deep Brand Purple** (`brand-deep`) supplies primary hover treatment.

### Secondary

- **RAS Accent** (`accent`) remains an incumbent global token; it is not a new admin accent assignment.

### Neutral

- **Public Background**, **White Surface**, **Soft Surface** and **Strong Surface** retain the global tokens `background`, `surface`, `surface-soft` and `surface-strong`.
- **Ink**, **Muted Text** and **Quiet Line** retain `ink`, `muted` and `line` for text hierarchy and division.
- **Admin Canvas**, **Pale Rail**, **Active Navigation** and **Hover Navigation** are workspace-only surface treatments.
- Admin control and field lines support visible boundaries; `admin-focus` is the search focus outline.
- Pending amber, published green and rejected rose are paired background/ink tokens. Danger controls use their dedicated rose pair, distinct from a publication badge.

**The The Workspace Boundary Rule.** Apply admin-specific tokens, geometry and component treatments only within `.superadmin-workspace`; preserve public and chapter-admin design authority.

**The The Status Has Words Rule.** Pair semantic status color with the explicit labels Awaiting review, Published or Rejected.

## Typography

**Body Font:** Manrope Variable, Manrope, sans-serif, inherited from the global sans token. The incumbent global mono family remains IBM Plex Mono, monospace; admin legacy-panel overrides use the sans family instead.

**Character:** Compact and practical, with sentence-case labels. No new display font is introduced.

### Hierarchy

- **Headline:** workspace page heading; token `admin-headline`. It becomes 24px at the compact-desktop breakpoint and 23px on phones.
- **Section title:** editor section headings; token `admin-section-title`.
- **Body:** workspace base; token `admin-body`.
- **Description:** muted page introduction; token `admin-description`, constrained to 68ch. Expanded event prose uses 13px / 1.8 and 70ch.
- **Label:** actions and editor labels; token `admin-label`. Filter labels and row metadata are smaller. Use tabular numerals for dates, counts and pagination.

## Layout

All geometry below is scoped to `.superadmin-workspace`. The rail is fixed, independently scrollable and 232px wide. Main content clears the rail; the utility header is at least 65px tall. Content has a 1440px maximum width, centered, with 38px 36px 56px padding. At viewport widths of at least 1600px, horizontal padding is 48px.

At 1199px and below, the rail is 210px; page padding is 28px 24px 40px, list columns tighten and thumbnails hide. At 959px and below, the rail is replaced by a labeled native destination selector and the main margin disappears. At 599px and below, content padding is 25px 16px 36px, heading actions stack, filter fields form two columns, and event rows reflow into labeled compact records. Thumbnails return at a smaller size. Detail content and editor fields stack into one column.

Desktop filters use four tracks (1.5fr .8fr 1fr 1.2fr). Event rows use a flexible identity column followed by date (130px), status (130px) and action (84px), with a 16px gap. Rows are at least 100px tall. Pagination exposes eight records per page; it does not conceal a long list in a small scrolling panel. The focused editor uses 1.6fr / minmax(230px, 1fr) columns with a 28px gap; the compact-desktop variant uses 1.5fr / minmax(210px, 1fr) and an 18px gap.

Public header/footer are hidden only when the workspace is present. Preserve the skip link, semantic headings, native destination label and focusable main region.

## Elevation & Depth

The workspace uses quiet one-pixel borders and tonal layering rather than panel shadows. The global soft and lift shadow tokens remain available to existing public surfaces; their existence does not prescribe admin elevation. Open event rows and detail backgrounds gently separate context without floating a second permanent panel.

**The Flat Workspace Rule.** Separate working surfaces with quiet borders and tonal fills; do not apply public ambient shadows to the admin list and form panels.

Focus is structural feedback: the global ring is a 3px translucent purple outline with 3px offset; search uses its own 2px outline with 1px offset. Preserve both. The skip link appears on focus.

## Shapes

Use the frontmatter's admin radius roles: small status badges, gently rounded controls, slightly softer navigation, panels and dialogs. Cards are bordered working containers rather than promotional tiles. Avatar and badge dots are circular. The upload area and empty state use dashed boundaries. Dialogs are limited to min(440px, 100% - 32px).

## Components

### Buttons

Primary actions use brand purple, white text and a darker hover. Secondary actions use white with a quiet border; hover lightens the surface and strengthens the border. Danger actions use the rose danger pair. Controls are at least 40px tall on desktop and 42px on phones; small row actions are 34px and 36px respectively. Token component heights describe the desktop minimum, not a fixed cap. Disabled buttons use half opacity and a not-allowed cursor. Text actions underline on hover. Background and border transitions last 150ms.

### Inputs / Fields

Editor fields use white surfaces, thin field borders, 5px corners, 10px padding and a 42px minimum height. Search is an icon-and-input group with a 42px minimum height, 6px corners and a focus-within ring. Keep accessible labels even where visually hidden. Selects remain native. Textareas resize vertically. Errors remain explicit text and alert banners; uploading disables the editor fieldset and changes save copy.

### Navigation

Pale purple navigation uses 44px minimum destinations, compact sans labels, a purple active fill/text pair and counts where relevant. Active destination uses `aria-current="page"`; library filter buttons use `aria-pressed`. At the rail breakpoint, preserve labeled native selection rather than a collapsed icon-only menu.

### Chips

Publication badges combine explicit state text with a small current-color dot. Keep the pending, published and rejected pairs distinct. Count badges use tabular numerals and a purple tonal fill; they are not actionable status filters.

### Cards / Containers

Filter, list and form surfaces are white with quiet borders and 9px corners. Filter padding is 18px; form padding is 24px. Phone variants reduce these to 13px and 20px. Empty states use a dashed boundary, short explanation and an applicable recovery action.

### Event review and editor

Rows expose ownership, event date, status and the next action. Review expands details in context; rejection exposes a reason field. Successful approval leaves the pending queue and updates counts/pagination. Browsing and creation use separate surfaces; dirty-editor navigation is guarded. Preserve the existing API, authorization, mutation feedback and private evidence behavior.

## Do's and Don'ts

### Do:

- Do preserve the existing purple branding and Manrope family.
- Do scope admin-specific layout and component styling to `.superadmin-workspace`.
- Do retain native selects, visible labels, keyboard focus and disabled feedback.
- Do keep public and chapter-admin behavior and styling under their existing authority.
- Do use source code as the design authority and review screenshots as evidence.

### Don't:

- Don't introduce a global public-site redesign through these admin tokens.
- Don't rely on color alone to communicate publication state.
- Don't add new shipping raster assets for this workspace.
- Don't extend the reviewed UI ship verdict beyond the verified superadmin scope.

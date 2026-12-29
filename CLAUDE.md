# Design System — Slate (Grey-Blue)

## Project stage: in development, not in production
The project is still under development and has not been released: there are no production users or production data. Screens, flows and API usage may be reworked freely; don't keep old behaviour or add compatibility shims for a release that does not exist. When this changes, update this section.

The single source of truth for all colors, typography, and component styles is `theme.ts` (MUI theme, light mode, slate/grey-blue palette with blue accent). Claude Code must not hardcode hex values in components — always reference theme tokens instead.

## Rules for Claude Code
1. All styles must come from theme.ts only — colors, spacing, radii, and typography. Never hardcode hex colors, or arbitrary px values. Always use theme tokens: `theme.palette.background.default`, `theme.palette.text.secondary`, `theme.palette.divider`, etc. — via `useTheme()` or the `sx` prop.
2. If a new color/shade/token is needed, add it to `theme.ts` first (as a new palette token or component override), then reference it — do not inline a one-off value in a component.
3. Do not use gradients unless explicitly specified.
4. All interactive elements must have states: default, hover, active/focus, disabled — defined via MUI's built-in state handling or explicit `styleOverrides` in `theme.ts`.
5. Component-level style overrides (buttons, inputs, tables, cards, app bar, etc.) belong in `theme.ts` under `components`, not scattered across individual component files.

## Spacing Scale
Use only steps from this scale: `4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px` (in `sx` spacing units: 0.5, 1, 1.5, 2, 3, 4, 6, 8).
Do not use arbitrary values like `13px`, `18px`, `2.5` (20px), `0.25` (2px) or `5` (40px), etc. A 1–2px hairline (border, outline) is not spacing. The two exceptions are in "Form fields: height and gaps": fields and buttons are 38px high and a label sits 6px above its field.

## Radii
- Small elements (badges, tags): `6px`
- Inputs: `8px` 
- Buttons: set by size in `theme.ts` (small `10px`, medium `12px`, large `14px`) — see Buttons below
- Filter pills: `12px` (as the medium button they stand beside)
- Cards, modals (`MuiDialog`): `12px`
- Large containers: `16px`

(These are already registered in `theme.ts` via `shape.borderRadius` and component-level `styleOverrides`.)

## Typography Scale
Defined in `theme.ts` under `typography`. Use MUI's `variant` prop (`h1`–`h5`, `body1`, `body2`, `subtitle1`, `subtitle2`, `caption`, `captionStrong`, `overline`) rather than custom font-size/weight/line-height values in components. **Weight 600 is a variant, not `fontWeight` in `sx`**: a label, a name or a figure that must stand out in text is `subtitle2` (13px) or `subtitle1` (14px), a small one `captionStrong`. A size outside the variants is allowed only for a glyph inside a badge or a tiny annotation, with a comment saying why.

| Variant | Size / Weight | Line-height |
|---|---|---|
| h1 | 30px / 700 | 38px |
| h2 | 24px / 600 | 32px |
| h3 | 20px / 600 | 28px |
| h4 | 18px / 600 | 26px |
| h5 | 16px / 600 | 24px |
| body1 | 14px / 400 | 20px |
| body2 | 13px / 400 | 18px |
| subtitle1 | 14px / 600 | 20px |
| subtitle2 | 13px / 600 | 18px |
| caption | 12px / 400 | 16px |
| captionStrong | 12px / 600 | 16px |
| overline | 11px / 600 | 14px |

Font family: `Inter, system-ui, sans-serif`. Figures in tables line up (`tabular-nums` is set on every `TableCell`); set it by hand on a number outside a table that sits in a column (an order number, an amount).
`subtitle1`/`subtitle2`/`captionStrong` render as a `p`/`span` (`variantMapping` in the theme), not as the headings MUI would make of them.

## Buttons — functional minimalism (2026 standards)
The whole look lives in `MuiButton` (and `solidStyle()`) in `theme.ts`; a button in a component is just `<Button variant=... color=...>` with no look of its own. Style: flat faces, rounded corners, one thin soft shadow, feedback from colour and a small press. No gradients, bevels or hard "3D" edges (that is the 2010 skeuomorphic look).

- **Hierarchy** — three tiers plus danger. Keep hierarchy (what the action is) apart from state (what is happening now).
  - **Primary** — `variant="contained"`: solid blue. **One per decision point** (a page header, a dialog, a form section): the action that completes the task (Save, Create work order). A selected segment of a switch is not a button: use `ToggleButtonGroup`, whose selected item is tinted, not solid.
  - **Secondary** — `variant="outlined"`: white face, a soft grey border (`controlBorder` in `theme.ts`, slate-300), dark label, blue icon. Everything that supports or leaves the task: Cancel, Close, Back, "Add item", "Today". Cancel in a header, dialog or form is always this one.
  - **Tertiary** — `variant="text"`: plain text in the muted `solidBlue.face` (not the saturated brand blue-600, which shouts among the fields; the icon of a secondary button uses the same shade). Optional/inline actions inside content ("Change", "+ Discount"). A "Remove" link inside a row is `variant="text" color="error"`.
  - **Destructive** — `variant="outlined" color="error"` (red text and border) for the button that starts a delete/discard; `variant="contained" color="error"` only as the final confirm button of the confirmation dialog (`useConfirm`, `destructive: true`). Irreversible actions always go through that confirmation (or offer undo). Name the risk in the label ("Delete order", not "OK").
- **Look clickable and be readable**: label text ≥ 4.5:1 (the solid faces — `solidBlue` and `red` in `theme.ts` — are muted shades chosen to stay just above that; never white on the brand blue-500, and don't make them lighter without re-checking the contrast), solid faces ≥ 3:1 against the page (the secondary button is the deliberate exception: its soft slate-300 border is lighter, so it relies on the white face, the thin shadow, the dark label and the blue icon; its label still meets 4.5:1). Dark mode, if added, needs its own button tokens, not inverted ones.
- **Sizes**: medium 38px (default; the same height as a form field, the toolbar's search box and the filter pills), small 32px, large 48px (login only). On touch screens (`pointer: coarse`) the target is 44px: medium grows, small gets an invisible hit area. Font 13px / weight 600 (the one place a size outside the typography variants is allowed; a text button, which stands in running text, is 14px and a large one 15px). Labels never wrap. Keep 8px or more between neighbouring buttons.
- **Labels**: say the outcome with a verb and, where it helps, the object ("Save order", "Create work order"), not "OK", "Submit", "Next". Sentence case.
- **Icons**: only when they add meaning: a leading icon names the action (`AddIcon`, `LockOutlinedIcon`); a trailing `ArrowForwardIcon` means the button leaves the current screen; a trailing dropdown arrow opens a menu. No decorative icons. Icon-only buttons need an `aria-label` (and a tooltip when the icon is not obvious).
- **All six states come from the theme**: enabled; hover (face darkens, shadow grows a little); focus (`:focus-visible` 2px blue ring with a gap — never removed, never hidden under a sticky header/bar); pressed (darker face, shadow off, 2% shrink; none with `prefers-reduced-motion`); disabled (native `disabled`, half opacity; when the reason is not obvious, say why in helper text or a tooltip); loading (`loading` prop: the button keeps its colour and its label, a spinner shows at the start — never a bare spinner; a good label is "Saving…" while pending).
- **Semantics**: `<Button>` for actions on the page; in new code, navigation to another route is a link (`<Button component={RouterLink} to="...">`) rather than a button that calls `navigate` (older screens still use `navigate`). Never a `div`/`Box` made to look like a button.
- **Do not** restyle a button with `sx` (height, radius, colours, shadows, borders), build a custom-looking button out of `ButtonBase`/`Box`, or mix pill and rectangular buttons. If a new button kind is needed, add a variant to `theme.ts` first.
- Header buttons of full-page forms go through `FormPageActions` / `FormCancelButton` / `FormSaveButton` (`src/components/form/FormPageHeader.tsx`), which only add spacing and `type="submit"`.

## App bar title — never "ServiceDoc"
The app bar (`src/components/layout/AppLayout.tsx`) must **not** show the product name "ServiceDoc" anywhere inside the signed-in app (the login page is the only place for it). It shows the title of the **nearest left side menu item** to the current page, taken from `NAV_ITEMS` / `findNavItem()` in `src/components/layout/navItems.tsx` (the same list the side menu is built from): `/orders`, `/orders/new`, `/orders/:id` → "Заказ-наряды"; `/appointments*` → "Записи"; `/calendar` → "Календарь занятости"; `/directories*` → "Справочники"; `/settings*` → "Настройки".
- A section's **own page** (list, calendar, settings) has no `h1` in its body: the app bar is its title (it renders as the `h1`). Don't add a "Заказ-наряды" / "Записи" heading above the content again; the page's actions (e.g. "New work order") sit alone at the right.
- A page **below** a section (new / edit / details: "Детали заказ-наряда", "Новая запись", "Редактировать запись") keeps its own title with the back arrow in the page header (`FormPageHeader`); the app bar then shows the section name.
  - Exception, the work order page (`WorkOrderFormLayout`): it names itself in the app bar with `useAppBarTitle` ("Детали заказ-наряда" replaces the section name, still the `h1`), has no back arrow, and its header row holds the tabs on the left and Close order / Cancel / Save on the right. The order's own actions (print PDF, ...) sit at the left of the summary strip inside the card.
- The occupancy calendar's filter (employees on the Employees tab, service bays on the other) sits in the app bar at the left of the Day / Week switch, drawn there by the tab that owns it (`JobsCalendar` hands it a slot). Below 1366px there is no room (the switch and sign-out would leave the window), so it moves under the tabs.
- A new top-level page means a new entry in `NAV_ITEMS` (and a `nav.*` string in both locales), not a new title string in the app bar.

## Estimate rules (business logic that applies in every calculation)
- An estimate row is in the estimate (`Draft`, the default) or **rejected** (the "Reject" button; "Restore" brings it back). There is no "approve" step in the web app any more: `Approved` is still a value of the type but nothing sets it, and it counts like `Draft`. **A rejected row is counted nowhere**: not in the estimate's total, the tax line, the PDF, a list total, an export, any future calculation. Every sum over estimate rows goes through `isCountedItem()` (`src/features/workOrders/workOrderForm.ts`); the backend filters them out of the PDF (see the backend `CLAUDE.md`).
- The work order lists (the main table and the vehicle page's tab) show the order's cost in a "Cost" column (`OrderCost`, `useFormatMoney`): `workOrder.estimateTotal` from the server, the items without tax and without the rejected ones. The figures are never added up in the browser from the list.
- "Reject" opens `RejectServiceDialog` (not `useConfirm`: it has a field): the question plus an optional reason (`FIELD_LIMITS.rejectionReason`). The reason is kept on the row (`rejectionReason`) only while it is rejected; "Restore" and "Undo" clear it. It is shown on the vehicle page's "Rejected services" grid.
- Rejected rows are hidden in the estimate table by default. The switch "Show rejected (n)" (n = the number of rejected rows) shows them; they appear struck through, their "Total" figure and tax line too, even when it is "0,00 р.". With no rejected rows the switch is disabled at (0), not hidden, so the table does not jump.

## Switches (on/off controls)
- Use `ToggleSwitch` (`src/components/form/ToggleSwitch.tsx`), never a bare MUI `Switch`: it brings the pill from `MuiSwitch` in `theme.ts` (36x20, grey track with 3:1 contrast, white thumb, primary blue when on, visible focus ring, no motion with `prefers-reduced-motion`) plus its label, so the whole label is the click target (≥ 44px) and it reads as a `role="switch"` for screen readers.
- A switch applies **at once** (a view option, a setting that saves immediately). A choice that is submitted with "Save" is a checkbox; a choice among several exclusive options is a `ToggleButtonGroup` or radios.
- The label names the **on** state ("Show rejected (3)"), is always visible and never changes when the state does. Put the count in the label when the switch hides items.
- Placement: a switch that filters a table or list goes in a row right above that table, at its right edge, quiet (body2). Keep it in place when it has nothing to do (disabled) rather than hiding it: controls that appear and disappear move the content below. A setting inside a form goes with its field, label on the right of the switch. A switch is allowed in a form only when it turns the fields beside it on or off at once (a day of a work schedule); a choice that is only submitted with "Save" is a checkbox.
- When the switch hides something the user just did (a row that was rejected disappears), say where it went (a toast).

## Tables and calendar grids — one frame, one header style
Every new table (MUI `Table`) and every calendar grid repeats the style below; do not invent another.
- **Table**: wrap it in `<TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '12px' }}>` and use `TableHead` / `TableCell` as usual. The frame (`MuiTableContainer`) and the header (`MuiTableCell` `head`: page-background fill `background.default`, bold text, a line under it) come from `theme.ts`; add no `sx` for them and no header colour of your own.
- **The border is the token `tableBorder`** (`1px solid` `controlBorder`, slate-300; exported from `theme.ts`): the frame of the table and the line under its header are the same border, so change it only there.
- **Calendar grid** (not an MUI `Table`): the header row and its corner cell get `bgcolor: 'background.default'` and `borderBottom: tableBorder`; the outer frame is `border: tableBorder` with `borderRadius: '12px'` on the scrolling box. The name/time columns and the cells stay white (`background.paper`). Thin lines between columns inside the header stay `divider`. See `ResourceGrid`, `ResourceWeekGrid`, `AppointmentsWeekGrid`.
- Do not put a white (`background.paper`) fill on a header or hardcode the border colour or width.

## Lanes and drag-and-drop zones — one surface colour
Anything that holds white cards or rows to be dragged (a column of the work order board, the list of statuses in Settings) sits on the token `laneSurface` in `theme.ts` (slate-100, a step darker than the page, so the white items stand out). Never `background.default` or a colour of your own for such an area.
- The lane is `borderRadius: '12px'` (a board column: `16px`, a large container), the items on it `background.paper` with the usual border.
- While a card is dragged, the lane that takes it fills with `alpha(primary.main, 0.1)` and gets a dashed primary outline; no caption or placeholder box inside it.
- A lane with no cards stays empty: no "No orders" text or dashed box.

## Pagination — one style only
- Page every long list or table with `Pagination` (`src/components/Pagination.tsx`) and nothing else: `‹ 1 2 3 4 5 … 1271 ›` — round items, the current page a solid blue disc, grey arrows. Never MUI `TablePagination`, "rows per page" selectors, "1–10 of 50" labels, "Load more" buttons or a hand-made pager. The look lives in `MuiPaginationItem` in `theme.ts`.
- Placement: **below** the table, **outside** its frame (not inside `TableContainer`), **centred**, with the page's normal `Stack` spacing. It renders nothing when everything fits on one page.
- A page whose table can be long is **one screen tall** (the vehicles list and the work orders list; the board flows as usual): the root gets `...fillViewport(theme)` (`src/components/layout/fillViewport.ts`) and `gap`, the `TableContainer` shrinks (`flex: '0 1 auto'`) and scrolls inside with `stickyHeader` and `thinScrollbar`, and the pager sits in a `Box` with `mt: 'auto'`, so it stays at the bottom of the window at any size and the window itself never scrolls.
- Paging is on the server: the endpoint takes `page` (1-based) and `pageSize` and returns `{ items, totalCount, page, pageSize }`; the server moves a page past the end back to the last page, so show `data.page`, not the requested one. Keep the previous rows while the next page loads (`placeholderData: keepPreviousData`). Reset to page 1 when a search or filter changes.
- Page sizes are fixed per screen, not chosen by the user: work orders `9`, work catalog `10`, vehicles `10`, a vehicle's work orders `10`, a work order's activity log `20`.

## Edit forms — Save waits for a change, leaving asks first
Every form that edits something that already exists (a full page or a modal) follows two rules. Do not make a new one without them.
- **Save is disabled until something was changed.** The form is compared with how it was filled (a snapshot taken when the data was adopted, e.g. `JSON.stringify` of the fields; rows with random keys are compared by their content), so changing a value back to what it was disables Save again. A form layout takes an `isDirty` prop for this (`FormSaveButton ... disabled={!canSave || !isDirty}`; default `true`). A form that **creates** something needs no such rule: Save already waits for the required fields.
- **Leaving with unsaved changes asks first** (`unsavedChanges.*` strings, dialog via `useConfirm`, `destructive: true`, buttons "Leave" / "Cancel"). Applies to create forms too, compared with how the form opened (a slot picked on the calendar is the starting point, not an edit).
  - Full page: `useUnsavedChangesGuard(isDirty)` (`src/app/unsavedChanges/`) guards the side menu, links, back arrows, Cancel and the browser's back, and warns when the tab is closed. Call the `allowLeaving()` it returns right before `navigate` after a successful save, or it asks about the edits that were just saved. Call the hook before any early `return` (loading spinner) and pass `initialized && isDirty`.
  - Modal: `useConfirmedClose(isDirty, onClose)` returns the function for every user-initiated close (Cancel, the cross, Esc, a click beside the dialog). After a successful save call the plain `onClose`. A modal is mounted only while open, so its state starts fresh: take the snapshot with `useState(formKey)` on mount.
  - Settings tabs use their own save slot and `useUnsavedChanges` (`src/features/settings/`); the admin panel (English only) passes `'en'` as the hook's second argument.
- A new form that does not fit these two rules (nothing to compare, an action that saves at once) says why in a comment.

## Colour and contrast — WCAG 2.2 AA
- **Text is ≥ 4.5:1** on the surface it sits on, including the lane surface. Use `text.primary`, `text.secondary` (slate-550, 4.9:1 on a lane) or a `solidBlue`/`red` shade; placeholders are slate-500.
- **`text.disabled` (2.6:1) is for what is switched off or an edge, never for something to read.** A missing value ("—", "No customer") is `text.secondary`.
- **`success`, `warning` and orange are fills, never text** (2.2–3:1). Text in a status colour uses its dark shade (`phaseTone.closed.fg`, `primary.dark`). An error message is `error.main`, which is the destructive button's red (4.6:1).
- **White text only on a face that reaches 4.5:1** (`solidBlue.face`, `red[600]`), never on the brand blue-500 (3.7:1). Initials and tags on a tint use the dark shade of the hue (`InitialsAvatar`).
- **Controls and focus ≥ 3:1** where the edge is all that shows a control: the focus ring, a switch track, a selected state. A frame that sits next to a white face and a label (input, secondary button, table) may stay soft (see Edges).
- **Never colour alone**: an error has text and an icon, a status has its name, a selected item a check or a fill.
- Dark mode, if added, needs its own tokens, not inverted ones.

## Edges — two greys and nothing in between
- `divider` (slate-200): a line inside a surface: between rows, a card's edge (`Paper`), a section rule.
- `controlBorder` (slate-300, in `theme.ts`): the frame of what you operate or read as a block: a secondary button, a filter pill, an input, a table (`tableBorder` is this, 1px). Hover goes one step darker (slate-400), focus to blue.
- Both are deliberately softer than 3:1; the face, the label and the shadow carry the control. Do not add a third grey (no zinc/gray tints, no hex).

## Elevation and motion
- **Three shadows**, exported as `elevation`: `low` (a card at rest), `mid` (a card under the pointer; `Paper` elevation 1), `high` (menus, popovers and dialogs, set in the theme). No `boxShadow` of your own.
- **Motion tokens**, exported as `motion`: `fast` 120ms (hover, press, border), `base` 150ms (a fade or a slide in). Nothing slower; honour `prefers-reduced-motion` by turning the transition and any transform off.

## Page toolbar and filters
- One row above a table or board: search (38px, 420px wide, shrinks to 240px), then the filters, the count ("Found: 10", quiet, pushed to the right), and the page's one primary button at the far right. It is **the same in every view of a page** (list and board): switching the view changes nothing in it.
- A filter is a **filter pill** (`FilterChip`, `src/components/filters/`): 38px, as high as the search field and the button. Off it reads "Name ⌄", on it turns blue and shows only the pick, without the filter's name ("value ✕"; only the aria-label carries the name); the choices apply at once in a popover (no title strip: the pill already names the filter; full-width rows (40px, 44px with a checkbox) with a hairline between them: `MenuItem` with a `Checkbox`, light grey (slate-100) on hover, a faint blue wash with bold blue text when picked); it has no "Reset" button, the pill's cross switches the filter off. "Clear all" (small text button) appears only while a filter is on. No filter funnels in a table header.
- Pick **several** options with `CheckboxFilterContent`; pick **one** (a priority) with `SingleSelectFilterContent` (plain rows, the picked one tinted, an optional dot and a count at the right; pressing the picked row again switches it off). The pill's text for a pick is `selectionLabel()` ("Toyota", "Toyota +1"). A long list scrolls inside the popover (320px); a popover that is a form, not a list (the date range), is shown whole: `FilterChip fitContent`.
- Summary tiles that double as filters are not used: a filter is always a pill. The vehicles list is the model: search, then Priority / Make / Model pills. Make and Model offer only what the shop's vehicles have (`GET vehicles/filter-options`), and the models follow the makes picked.
- The view switch (list / board) is a `ToggleButtonGroup` in the app bar (`AppBarActions`), not in the toolbar.

## Dropdowns, menus and checkboxes — the approved look (one format, from `theme.ts`)
Every list that floats (a `Select` menu, an `Autocomplete` list, a menu, a filter popover) and every checkbox looks like this. The user approved it; it lives in `theme.ts` (`MuiMenu`, `MuiPopover`, `MuiMenuItem`, `MuiAutocomplete`, `MuiCheckbox`, `thinScrollbar`), so a new dropdown gets it by using the MUI component, with no `sx` of its own. Do not restyle rows, borders, hover or scrollbar in a component.
- **Panel**: 12px radius, a 1px `slate-200` border, `elevation.high`, no inner padding (the rows reach the edges). A panel has no title strip, not even the filter popover (the pill that opened it names the filter).
- **Rows**: full width, square, a 1px hairline between rows across the whole width (`rowDivider`; none under the last), text `slate-900` `body1`, 16px from the edge. Height **40px** for a plain row, **44px** when it starts with a checkbox. Hover is light grey `slate-100`, always grey, never blue. The picked row is a faint blue wash (`primary` 7%, 12% under the pointer) with bold `blue-700` text.
- **Checkbox** (`MuiCheckbox`, icons in `src/components/form/checkboxIcons.tsx`): a rounded box (about 18px in a list, `size="small"`), a `slate-450` edge when off (3:1), the solid-button blue (`solidBlue.face`) filled with a white tick when on (and a dash for indeterminate). Inside a list row it sits first, its box lines up with the text above it, and it takes no hover of its own (the row shows it). A checkbox row of a list is a `MenuItem` (`role="menuitemcheckbox"`, `selected`) with a `Checkbox size="small" tabIndex={-1} disableRipple sx={{ mr: 1 }}` in front, as `CheckboxFilterContent` and `MultiSelectFilter` do.
- **Scrollbar**: `thinScrollbar` (no arrows, no track, a 6px rounded `slate-300` thumb, darker on hover); the theme gives it to menus, popovers and `Autocomplete` lists. A scroll area of your own spreads `...thinScrollbar` into its `sx`.
- **Heights are set on the list, not the option**: MUI drops the option's minimum height at the `sm` breakpoint, so `MuiAutocomplete.listbox` sets it (`& .MuiAutocomplete-option`, with the media query repeated) and `MuiMenuItem` uses `&&&`. `VirtualizedListbox` has its own `ROW_HEIGHT` (40): keep it equal to the plain row height.
- A filter popover has no "Reset" button: the pill's cross switches the filter off.
- **An optional choice has no "None" row.** No "Not assigned", "No bay", "Any year" among the options: the field takes a **cross** beside the arrow that empties it (the Autocomplete's own clear button; for a `FormSelect` it is `clearable`, which hands `''` to `onChange`), and the placeholder says what empty means ("Not assigned"). The cross shows on hover or focus, always on a touch screen. A required field is not `clearable`. The one exception is a choice that is a mode, not an emptiness (the plate's country "None" switches the plate to free text).

## Form fields: height and gaps (one set for the whole app)
- **A field is 38px high** (`MuiOutlinedInput` and the date picker in `theme.ts`: a 20px line with 9px above and below). Text fields, selects, autocompletes, the date, time and plate fields, and the controls that stand in a row of the estimate table (cost-type toggle, executors, total) are all 38px. A new field takes its height from the theme; never set it by hand. A fixed-height piece beside a field follows it (`PlateField`'s country select).
- **A button, a filter pill, a toggle button and a toolbar's search box are 38px too** (medium; small buttons 32px, large 48px, a touch screen 44px). Everything that stands in one row is one height, so a field never sits 2px off the button beside it. The rows of a floating list (menu, select, autocomplete) stay 40px (44px with a checkbox): they are list rows, not controls.
- **Label to input is 6px** (`Stack spacing={0.75}` in `FormTextField`, `FormSelect`, `FormMultiSelect`, `AppDatePicker`, `SelectedEntityField`; a new field component with a label over an input does the same).
- **Rows of fields are 16px apart, the two columns of a row 24px** (`fieldsLayout` for the customer and vehicle cards; `Stack spacing={2}` in the order card, the dialogs and the settings forms). A card's heading to its first row is 24px (`FormSection`), a card's padding 32px.
- 38px and 6px are the only values off the spacing scale, on purpose; do not add a third.

## Dialogs
- A dialog is `Dialog` + `DialogTitle` (h4, 24px around) + content + `DialogActions`; the theme sets the radius (12px), the shadow, the 24px padding and the 8px gap. **Do not set `px`, `py` or `gap` on `DialogActions`.**
- Buttons at the right: the secondary one (Cancel, outlined) first, the primary one last (`contained`, one per dialog; `color="error"` only for a destructive confirmation). The label says the outcome ("Save order", "Delete order").
- A yes/no question is never a hand-made dialog: use `useConfirm()`.
- A dialog with a form follows "Edit forms" (Save waits for a change, closing asks first).

## Icons, icon buttons and avatars
- Icons come from `@mui/icons-material` (prefer the outlined variant for a new icon). Sizes: 16px beside `body2`/caption text, 20px (`fontSize="small"`) in a button, field or menu, 24px alone. A coloured icon follows the text contrast rules.
- An icon-only button is an `IconButton` with an `aria-label` (and a tooltip when the icon is not obvious). The small one (30px) gets an invisible 44px hit area on a touch screen, from the theme.
- A person is `InitialsAvatar` (`src/components/InitialsAvatar.tsx`): 24px beside text, 32px in a list row, dark-blue letters on a solid tint. Overlapping avatars use `AvatarGroup` with `spacing={4}`. No white letters on primary blue.
- A brand is `BrandLogo`, a plate is `LicensePlate`.
- A "why is it like this" hint is `InfoHint` (`src/components/InfoHint.tsx`): a round `?` icon button with a tooltip (`title`) and an `aria-label` (`label`); a tap opens it on a touch screen. Show it only when there is something to explain, not as a standing decoration; use it instead of a hand-made `Tooltip` + `IconButton` pair.

## Phone numbers — masked by the shop's country, saved plain
- A person's phone is `PhoneField` (`src/components/form/PhoneField.tsx`), never a bare `FormTextField`. The mask (`src/utils/phoneMask.ts`) follows the shop's country (`useShopCountry()`, from `GET /api/v1/general/shop`) and is **only how the number is typed and shown**: what the field hands back, and what is saved, is the plain number with its country code, E.164 (`+79143147703`), so telephony and messengers can use it as it is. A number that was started and not finished is flagged by the field, and the form's `canSave` includes `isCompletePhone(phone)`.
- A saved phone is shown with `useFormatPhone()` (`src/app/shop/`), never raw; the work order PDF does the same on the server (`PhoneFormat`, `General.Application`).
- The country is a field of the shop, set in the admin panel (Russia, United States, Kazakhstan). A new country is a new value of `ShopCountry` (`src/app/shop/shopCountry.ts`), a mask in `phoneMask.ts` and in `PhoneFormat`, and the same value on the backend (`ShopCountry`, `ShopCountryDto`).

## License plates — country, mask, drawing
- A plate has a country (`PlateCountry`, `src/utils/plateMask.ts`: the mask, the letters' alphabet, the region part) that is **saved with the vehicle** (`licensePlateCountry`; null for a plate saved before it was kept). The picker and the mask exist only for a shop of Russia (`usePlateMaskAvailable()`); any other shop saves the plate as free text with no country (`buildVehiclePayload(vehicle, plateMask)`).
- A framed plate is `LicensePlate value country`. With a country it is drawn as that country's real plate (`plateParts()` cuts it into the number and the region): the flag and code where the country prints them, a rule beside a region that has a cell of its own, smaller letters than digits for Russia and Kazakhstan, dashes in place of a region that is not filled in. Without a country, or with a plate the mask does not hold, it is the plain tag. A new framed plate on a screen gets `country` from its data. The work orders list (`variant="plain"`) and lists of suggestions show plain text. The customer link's page, the appointment screens and the PDF draw it too.

## Email addresses
- An email is `EmailField` (`src/components/form/EmailField.tsx`), never a bare `FormTextField`: it flags a wrong address ("Enter a valid email") only while the field is not focused, and the form's `canSave` includes `isValidEmail(value)` (`src/utils/email.ts`; an empty value is valid, whether it is required is the form's own rule). The server checks the same rule (`EmailRule` / `[ValidEmail]` in `Common.Validation`).

## Text length — every text input has a limit
- A text input takes at most as many characters as its column on the server: `maxLength` on the input from `FIELD_LIMITS` (`src/utils/fieldLimits.ts`; a `CellField` and `FormCreatableAutocomplete` take a `maxLength` prop). A search box takes `FIELD_LIMITS.search`, a password `FIELD_LIMITS.password`.
- A new text field means a limit in three places that stay equal: the column (`HasMaxLength`), `FieldLimits` in `General.Core` with a FluentValidation rule on the request (see the backend `CLAUDE.md`), and `FIELD_LIMITS` here. Without a limit the server answers 400 with its message; a column limit alone would be a 500.

## Empty, loading and error states
- **Empty list with a filter on**: one line saying nothing matches and a "Clear all" text button. **Empty with no filter**: one line saying what is not there yet and, if the user can add it, the page's primary action. No illustrations, no boxes.
- **An empty lane or column stays empty**: its count says 0; no placeholder.
- **Loading**: a skeleton in the shape of the content when the layout is known (`BoardSkeleton`), otherwise a centred `CircularProgress`. Keep the previous rows while the next page loads (`keepPreviousData`), dimmed to 60%, `aria-busy`. A button that waits shows its own spinner (`loading`), never a page-wide one.
- **Error**: a toast through `useToasters` with the reason from `extractErrorMessage`; a field error is the field's helper text in `error.main` with the field's red outline. No `alert()`, no inline banner for a failed request.
- A value that is missing in a cell is "—" in `text.secondary`.

## Tokens exported from `theme.ts`
`tableBorder`, `controlBorder`, `laneSurface`, `elevation` (low / mid / high), `motion` (fast / base), `phaseTone` (custom / noPhase / closed: `fg`, `bg`, `dot`), `technicianAvatar`, `thinScrollbar` (a scroll area inside the page; menus, dropdowns and popovers get it from the theme), `PRIORITY_COLOR_*` (the shop's priority palette), and the palette entries `appointment`, `neutral`, `confirmed`, `now`. Reach for one of these before adding a value.

## Customer and vehicle pickers (work order and appointment forms)
- The two cards search apart: the customer's by **name or phone** (`GET customers/search`), the vehicle's by **plate or VIN** (`GET vehicles/lookup`, any vehicle of the shop, with its owner and last reading). Both start after 2 characters, debounced. The vehicle picker with nothing typed in it lists the form's customer's own vehicles (`GET vehicles?customerId=`); the shop-wide lookup runs only once something is typed.
- Picking a **vehicle** from the lookup fills the vehicle and puts its owner into the customer card (an empty card when it has none; a pick from the customer's own list leaves the customer alone), through `useCustomerVehicleSelection` (`selectVehicleOwner`); the same owner as already in the form is left as typed. Picking a **customer** fills their latest vehicle (`selectLatestVehicle`).
- "Replace" empties, it does not just reopen the search: on the customer it wipes the customer and the vehicle (as if both were new), on the vehicle only the vehicle with its id, so the car typed next is a new one for the same customer. Ids go to null, which is what makes the server create instead of update.
- The visit's mileage is not a property of the vehicle: picking a vehicle never copies its last reading into the field (it is only the hint under it) and keeps what was typed; "Replace" on either card clears the field.

## Vehicle page (`/vehicles/:id`, `VehicleDetailsPage`)
- A row of the vehicles list opens it (the row and, for the keyboard, the vehicle's name are links). Like the work order page it names itself in the app bar with `useAppBarTitle`: "Vehicle detail: Toyota 105 2025, В334ВВ 27 / VIN" (`vehicleSubject`; what is missing is left out). Save is not in a page header: it saves just the left card, so it sits in that card's own footer (a strip on `background.default` under the two sections, "You have unsaved changes" at its left, Save at its right). The edit-form rules apply: Save waits for a change, leaving asks first; after a save the form is filled again from the answer.
- The page has no back link (the side menu leads back to the list; the link stays only on the "not found" screen). At the top, a summary card across the page (`VehicleSummaryCard`): the brand's emblem (`BrandLogo size="large"`, 48px), the name (`h3`), the framed `LicensePlate`, "year · VIN" under it, and at the right three figures (mileage, number of work orders, number of rejected services; the counts come from the same first-page requests as the grids, so there is no extra call). It shows the saved vehicle, so it changes after a save, not while typing.
- A vehicle has no mileage field: a reading belongs to a visit (see the backend `CLAUDE.md`). The vehicle's form has none (`VehicleInformationCard` shows the mileage input only with `visitMileage`, i.e. in the work order form, where it is the order's own reading and a hint under it names the last one with its date). The summary shows `lastMileage` with the date of the order it was read on ("Mileage · 16 Dec").
- A phase is drawn as `PhaseBadge` (a dot and the name in the tone of `phaseTone`: new grey, closed green, any other blue), the same idiom as the customer's page, never as a grey chip. Each grid has a `GridTitle` (`h5` plus a count pill with the total, not the page's rows).
- Left, one card with two sections: the vehicle and its owner. They are the order form's own `VehicleInformationCard` / `CustomerInformationCard` with `compact hideSearch` (the vehicle is fixed here, so there is no picker of other vehicles or customers). The server edits the vehicle's current owner in place (`PUT api/v1/general/vehicles/{id}`); a vehicle with no owner gets a new one when the fields are filled. Changing the owner here changes it for all their vehicles and orders, as in the order form.
- Right, tabs: Activities, Messages, Work orders, Activity log. Only Work orders is built, as two framed grids one above the other, each with its own title (`h5`) and `Pagination`, sharing column widths (`gridColumns.ts`; a header row of 8px padding, the same minimum width, and an empty column in the work orders grid so its cost, left-aligned, stands right under the rejection reason) so the columns line up: "Rejected services" (`VehicleRejectedServices`: order number, phase, service, rejection reason, created, closed; one row per rejected item of the vehicle's orders, `GET vehicles/{id}/rejected-services`) and "Work orders" (`VehicleWorkOrdersTab`: the list endpoint with `vehicleId`, with the order's cost). In both the row is not clickable but still turns grey under the pointer; the order opens only from the order number link. The other tabs are `VehicleTabPlaceholder` until they are specified. The page opens on Work orders.
- The vehicle page has no activity log yet: edits of the vehicle or owner here are not logged anywhere (the work order's log covers only what is edited on an order).

## Activity log of a work order
- The history button (`HistoryOutlined` icon button, `aria-label` "Activity log") sits at the left of the print button in the summary strip; it opens `WorkOrderActivityDialog` (`src/features/workOrders/components/activity/`), a read-only dialog: a timeline, newest first, each entry a rail marker with the kind of action, a title ("Work order updated"), who and when (shop zone), and under it one line per change (`ActivityChangeLine`: "Field: ~~old~~ → new", "Service added: «name» · amount"). The oldest entry is "Work order created". An action of the system reads "System". Paged with `Pagination`, 20 entries a page.
- **A new field of the order, of an estimate item or of a product is not done until the log shows it**: the server compares it and gives it a key (see the backend `CLAUDE.md`), and here it needs `workOrderActivity.fields.<key>` in both locales and, when it is a number, a date or an enum, a case in `useActivityValueFormat`. A field with no label shows a raw key.
- A rejected estimate item shows no amount in the log (the server leaves it out), like everywhere else.

## Where to look for specifics
- Colors, palette tokens, component overrides (buttons, inputs, paper, app bar, table cells): `theme.ts`
- Anything not yet covered in `theme.ts` (new component type, new state): add it there first, following the existing slate/blue palette, then use it.

## Tech Stack Conventions

Use these libraries/patterns consistently across the project. Do not introduce alternatives without explicit approval.

- **HTTP client**: `axios` (not `fetch`) — use a shared configured instance (base URL, interceptors for auth/errors).
- **UI library**: `MUI` (Material UI) — use MUI components as the base; do not mix in other component libraries.
- **Icons**: `@mui/icons-material` — do not mix in other icon sets (e.g. lucide, react-icons) unless a specific icon is missing.
- **Server state / data fetching**: `React Query` (`useQuery` / `useMutation`) for all server-state fetching, caching, and invalidation. Do not fetch data manually in `useEffect`.
- **Client/global state**: `Redux Toolkit` — use `createAsyncThunk` for async actions that mutate global state; use React Query for read-only server state instead of duplicating it in Redux where possible.
- **Routing**: `React Router` — use `useNavigate`, `useParams`, nested routes; protected routes via a wrapper component.
- **Notifications**: `useToasters` hook for all success/error/info feedback — do not use inline error text or `alert()`.
- **Dates**: `Luxon` for date/time handling — do not mix in `moment` or raw `Date` manipulation. All API/DB datetimes are UTC; when rendering or editing a datetime for the user, convert it to the shop's zone via `useShopTimeZone()` (see below) — never render a raw UTC value or the browser's local zone.

## Shared / Common Components

Before building a new UI primitive (form field, picker, dialog, provider/hook), check whether one already exists and reuse or extend it — never build a feature-local one-off duplicate.

- **Form fields** (`src/components/form/`): `FormTextField`, `FormSelect`, `FormCreatableAutocomplete`, `SelectedEntityField`, `AppDatePicker`, `AppTimeField`, `PhoneField` (see Phone numbers), `EmailField`, `ToggleSwitch` (see Switches). All share the same label-above-field pattern (`Typography` label with a red `*` when `required`, wrapped in `Stack spacing={1}`) and the same outlined-input look from `theme.ts`. Match this pattern exactly when adding a new field component so every form in the app looks consistent.
- **Confirmation dialogs** (`src/app/confirm/`): `useConfirm()` — `const ok = await confirm({ message, title?, confirmLabel?, cancelLabel?, destructive? })`. One dialog is mounted once at the app root; every "are you sure?" prompt (deletes, discards, etc.) anywhere in the app must go through this hook instead of a new `Dialog` built inline.
- **Hint icon** (`src/components/InfoHint.tsx`): `<InfoHint title="…" label="…" />`, see Icons, icon buttons and avatars.
- **Toasts** (`src/app/toasters/`): `useToasters()` — see Notifications above.
- **Localization** (`src/app/localization/`): `AppLocalizationProvider` wraps MUI X's `LocalizationProvider` and keeps its locale in sync with the active i18next language. Never add a second `LocalizationProvider` in a feature — date/time pickers must go through `AppDatePicker`/`AppTimeField` so they inherit this automatically.
- **Shop time zone** (`src/app/shop/`): `useShopTimeZone()` — returns the logged-in shop's IANA time zone string (e.g. `"America/New_York"`, defaults to `"UTC"` while loading), backed by a React Query hook (`useShopSettingsQuery`) hitting `GET /api/v1/general/shop`. Use it whenever a component displays or edits a UTC API timestamp: `DateTime.fromISO(isoUtc, { zone: 'utc' }).setZone(zone)` to display, and `.toUTC().toISO()` to convert a shop-local picked value back before sending to the API. See `src/features/jobs/timeUtils.ts` and `src/features/jobs/components/JobCard.tsx`/`JobFormModal.tsx` for the established pattern. Only exception: admin-panel views that span multiple shops (e.g. `src/admin/features/repairShops/RepairShopsPage.tsx`) have no single "current shop" and must not use this hook — it requires the shop-scoped JWT the admin panel doesn't have.

If a genuinely new reusable primitive is needed, add it under `src/components/` (plain components) or `src/app/<name>/` (provider + hook pairs, mirroring `confirm/` and `toasters/`) so every feature can reuse it — do not implement a look-alike inside a `features/*` folder.

### Credentials for test local shop: owner@example.com password123

### Comments: no obvious ones
Do not leave comments that merely restate what the code already says (`// open the dialog`, `// state for the name`, `{/* Header */}` above a `<Header />`). Names and structure should carry that. Write a comment only when it adds what the code cannot show: *why* something is done (a business rule, a workaround, a non-obvious constraint), or a warning about a surprising side effect. Applies to new code and to code you touch.

### Conventions checklist for Claude Code
1. New API calls → `axios` instance + wrapped in a `useQuery`/`useMutation` hook.
2. New global/cross-page state → Redux slice with `createAsyncThunk` for async logic.
3. New user feedback (success/error) → `useToasters`, never inline text or browser `alert`.
4. New icons → pull from `@mui/icons-material` first.
5. New pages/routes → register via `React Router`, wrap protected ones in the auth guard component.
6. New colors/styles → add to `theme.ts` first, then reference — never hardcode.
7. New form field, dialog, or provider/hook → check `src/components/form/` and `src/app/` first; reuse what's there, or add it there if missing — never duplicate inside a `features/*` folder.
8. New or changed edit form (page or modal) with a Save button → Save disabled until changed, and a confirmation before leaving with unsaved changes (see "Edit forms").
9. **New input field → its validation, always.** A text input gets `maxLength` from `FIELD_LIMITS` (a new limit goes there and in `FieldLimits` on the server; see "Text length"). An email is `EmailField` and a phone is `PhoneField`; a number gets a `max` (and `maxDecimals`) that match the server's range. If the field is required or has a format, the form's `canSave` includes it. The same rule is added on the backend in the request's FluentValidation validator, never the frontend alone.
10. **New field of a work order, an estimate item or a product → the activity log shows it** (label in both locales, formatting if it is not plain text; see "Activity log of a work order").
## Customer link: the anonymous order page
- `/s/<token>` is what the customer opens, and it is **its own entry**, not a route of the staff app: `public.html` → `src/public/main.tsx`, like `admin.html`. Why: the customer downloads about a third of what the staff app weighs (175 kB gzip against 467), and on a separate origin the page cannot reach the staff's tokens in `localStorage`. The production host rewrites `/s/*` to `public.html` (Vite does it in dev and preview: `publicPageRewrite` in `vite.config.ts`); `VITE_PUBLIC_LINK_ORIGIN` points the links at a separate (short) domain.
- **`src/public` imports nothing of the staff app**: no store, no `apiClient`, no `features/`, no main `i18n`. An ESLint rule (`no-restricted-imports` in `eslint.config.js`) allows only the theme, `index.css`, `LicensePlate` and `api/publicClient` from outside it. It has its own strings (`src/public/locales`, own `i18n.ts`, nothing stored between visits) and its own small types.
- One narrow column built for a phone, written in the **shop's** language (`usePublicOrderLanguage`), dates in the shop's zone, no "ServiceDoc" anywhere. It talks to the server through `publicClient` only: `apiClient` would send a token and, on a 401, send the visitor to `/login`.
- `public.html` carries `noindex` and `no-referrer` as `meta` tags, because the address is the secret. A revoked or mistyped link, a rate limit and a failure are three plain states (`PublicOrderProblem`), no toast.
- The look is a printed slip: sections on one sheet, dotted rules between lines, a dashed edge above the total. It uses theme tokens and variants only. Amounts use a non-breaking space before the currency.
- The shop manages the link from the link icon in the order's summary strip (`WorkOrderShareLinkDialog`): create, copy, replace, revoke (both go through `useConfirm`, `destructive`). It saves at once, so closing asks nothing.

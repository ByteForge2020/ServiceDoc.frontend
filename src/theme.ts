import { createElement, type CSSProperties } from 'react'
import { createTheme, alpha } from '@mui/material/styles'
import '@mui/x-date-pickers/themeAugmentation'
import {
  CheckboxCheckedIcon,
  CheckboxIndeterminateIcon,
  CheckboxUncheckedIcon,
} from './components/form/checkboxIcons'

// Slate (grey-blue) design system. This file is the source of the tokens; frontend/CLAUDE.md says how to use them.
const slate = {
  900: '#0f172a',
  // The tooltip face: white text on it is 7.6:1, softer than the near-black slate-900.
  600: '#475569',
  500: '#64748b',
  // Body secondary text: 4.9:1 even on the lane surface (slate-500 is 4.3:1 there).
  550: '#5b6b82',
  // The track of an "off" switch: 3:1 against white and the page (WCAG non-text contrast).
  450: '#8492a6',
  400: '#94a3b8',
  300: '#cbd5e1',
  200: '#e2e8f0',
  100: '#f1f5f9',
  50: '#f8fafc',
}

// The page behind the cards (and the fill of table and calendar headers).
const pageBackground = slate[50]

const status = { success: '#22c55e', warning: '#f59e0b', error: '#ef4444' }

const blue = {
  800: '#1e40af',
  700: '#1d4ed8',
  600: '#2563eb',
  500: '#3b82f6',
  400: '#60a5fa',
}

// Two greys for edges, nothing in between. `divider` (slate-200) is a line inside a surface (between rows, under a header
// cell, the edge of a card). `controlBorder` (slate-300) is the frame of something you operate or read as a block: a
// secondary button, a filter pill, an input, a table. Both are deliberately lighter than 3:1; a control is still read as
// one thanks to its white face, its label and (a button) the thin shadow.
export const controlBorder = slate[300]
// The frame of a table or calendar grid and the line under its header: one border, so they always match.
export const tableBorder = `1px solid ${controlBorder}`
// A hint of a line, not a rule: the vertical separators between side-by-side sections of one card, which only group
// what is already apart by whitespace.
export const faintDivider = slate[100]
// Every filter pill is at least this wide (the width of the longest name, "Ответственный"), so the pills of a toolbar are one size
// while off; one with a picked value grows past it.
const FILTER_PILL_MIN_WIDTH = 144
// For identifiers read character by character (a registration plate): every glyph is as wide as the next, so a column of
// them lines up and letters and digits don't jump in width. Inter's `tabular-nums` fixes only the digits.
export const monoFontFamily = "ui-monospace, 'Cascadia Mono', 'SF Mono', Consolas, 'Liberation Mono', monospace"

// The surface of a lane or a drag-and-drop zone that holds white cards or rows (the work order board, the phases list): a step
// darker than the page, so what sits on it stands out. One colour for all of them.
export const laneSurface = slate[100]

// A faint hairline under a row of a floating list (menu, dropdown), the full width of the panel. The last row has none.
const rowDivider = {
  content: '""',
  position: 'absolute',
  left: 0,
  right: 0,
  bottom: 0,
  height: 1,
  backgroundColor: slate[200],
  pointerEvents: 'none',
} as const

// Elevation: three shadows and no others. low = a card resting on a surface; mid = a card under the pointer, a popover's
// small cousin; high = what floats over the page (menus, popovers, dialogs).
export const elevation = {
  low: `0 1px 2px ${alpha(slate[900], 0.06)}`,
  mid: `0 4px 12px ${alpha(slate[900], 0.1)}`,
  high: `0 12px 32px ${alpha(slate[900], 0.16)}`,
}

// Motion: 120 ms for a state change (hover, press, a border), 150 ms for something that fades or slides in. Nothing is
// slower; `prefers-reduced-motion` switches all of it off.
export const motion = { fast: '120ms', base: '150ms' }


// What a status looks like wherever it is named (the board's lane, the list's chip): a custom status is blue, "new" is
// grey, "closed" is green. `fg` meets 4.5:1 on its own `bg`.
export const phaseTone = {
  custom: { fg: blue[700], bg: alpha(blue[600], 0.1), dot: blue[500] },
  noPhase: { fg: slate[500], bg: slate[100], dot: slate[400] },
  closed: { fg: '#15803d', bg: alpha(status.success, 0.14), dot: status.success },
}

// A field in a toolbar is 40px, not the form fields' 38px: it stands in one row with the filter pills and the primary button, which are
// 40px high. Spread into the `sx` of its `TextField`.
export const toolbarFieldSx = { '& .MuiOutlinedInput-input': { paddingTop: '10px', paddingBottom: '10px' } } as const

// A technician's initials: a solid tint (not a translucent one), so avatars that overlap in a group hide each other cleanly.
export const technicianAvatar = { bg: '#e0e9fc', fg: blue[700] }

// A slim scrollbar for a scroll area inside the page (the board's lanes, every dropdown and menu): the native one is a fat
// bar with arrows. Here: no arrows, no track, a 6px rounded thumb floating in a 10px gutter (the transparent border does
// it), slate-300, one step darker under the pointer. Firefox has no such pseudo-elements and gets its own thin bar.
export const thinScrollbar = {
  '&::-webkit-scrollbar': { width: 10, height: 10 },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: slate[300],
    borderRadius: 8,
    border: '2px solid transparent',
    backgroundClip: 'content-box',
  },
  '&::-webkit-scrollbar-thumb:hover': { backgroundColor: slate[400], backgroundClip: 'content-box' },
  '&::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
  '&::-webkit-scrollbar-button': { display: 'none' },
  '@supports not selector(::-webkit-scrollbar)': { scrollbarWidth: 'thin', scrollbarColor: `${slate[300]} transparent` },
} as const

// Destructive actions: a muted red. 600 is the face and the text colour (white on it, and it on white, both 4.6:1).
const red = {
  800: '#a23535',
  700: '#b93f3f',
  600: '#cb4848',
}

// The face of a solid primary button: a softer blue than the brand blue (still 4.5:1 for the white label).
const solidBlue = { face: '#4472d6', hover: '#3b66c6', press: '#315aaf' }

// Marks appointment entries (work that is only planned until the appointment becomes a work order).
const violet = {
  600: '#7c3aed',
  500: '#8b5cf6',
  400: '#a78bfa',
}

// Marks "now" on the occupancy calendar (the line and its dot): an orange that stands apart from the blue entries and
// the blue "today" disc without the alarm of a red.
const orange = { 500: '#F76B15', 400: '#FB923C', 600: '#D95A0B' }

// A solid button: a flat face that darkens on hover and press, lifted off the page by one thin soft shadow (it grows a
// little on hover and goes away when pressed, together with a 2% shrink). Busy keeps the face and shows a white spinner.
function solidStyle(face: string, hover: string, press: string) {
  return {
    color: '#ffffff',
    backgroundColor: face,
    boxShadow: `0 1px 2px ${alpha(slate[900], 0.16)}`,
    '&:hover': { backgroundColor: hover, boxShadow: `0 2px 6px ${alpha(slate[900], 0.2)}` },
    '&:active': { backgroundColor: press, boxShadow: 'none', transform: 'scale(0.98)' },
    '&.Mui-disabled': { boxShadow: 'none' },
    '&.MuiButton-loading': { backgroundColor: face, color: '#ffffff', opacity: 1 },
    '&.MuiButton-loading .MuiButton-loadingIndicator': { color: '#ffffff' },
  }
}

// The fixed palette a shop picks from for its maintenance priorities: a hue and one of four shades of it. The server
// stores only the keys ("red", "red-dark", "red-light", "red-pale"; the plain hue is the middle shade), the colours live here.
const PRIORITY_HUES = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink', 'grey'] as const
const PRIORITY_SHADES = ['dark', 'base', 'light', 'pale'] as const
type PriorityHue = (typeof PRIORITY_HUES)[number]
type PriorityShade = (typeof PRIORITY_SHADES)[number]

export type PriorityColorKey = PriorityHue | `${PriorityHue}-${Exclude<PriorityShade, 'base'>}`

const priorityScales: Record<PriorityHue, [string, string, string, string]> = {
  red: ['#b91c1c', '#ef4444', '#f87171', '#fca5a5'],
  orange: ['#c2410c', '#f97316', '#fb923c', '#fdba74'],
  yellow: ['#a16207', '#eab308', '#facc15', '#fde047'],
  green: ['#15803d', '#22c55e', '#4ade80', '#86efac'],
  teal: ['#0f766e', '#14b8a6', '#2dd4bf', '#5eead4'],
  blue: ['#1d4ed8', '#3b82f6', '#60a5fa', '#93c5fd'],
  purple: ['#7e22ce', '#a855f7', '#c084fc', '#d8b4fe'],
  pink: ['#be185d', '#ec4899', '#f472b6', '#f9a8d4'],
  grey: ['#334155', '#64748b', '#94a3b8', '#cbd5e1'],
}

function priorityKey(hue: PriorityHue, shade: PriorityShade): PriorityColorKey {
  return (shade === 'base' ? hue : `${hue}-${shade}`) as PriorityColorKey
}

/** The picker's layout: a row per shade (dark to pale), a column per hue. */
export const PRIORITY_COLOR_GRID: PriorityColorKey[][] = PRIORITY_SHADES.map((shade) =>
  PRIORITY_HUES.map((hue) => priorityKey(hue, shade)),
)
export const PRIORITY_COLOR_KEYS: PriorityColorKey[] = PRIORITY_COLOR_GRID.flat()

const priorityColors = Object.fromEntries(
  PRIORITY_HUES.flatMap((hue) =>
    PRIORITY_SHADES.map((shade, index) => [priorityKey(hue, shade), priorityScales[hue][index]] as const),
  ),
) as Record<PriorityColorKey, string>

declare module '@mui/material/styles' {
  interface Palette {
    /** Colours of the maintenance priority chips, by palette key. */
    priority: Record<PriorityColorKey, string>
    appointment: Palette['primary']
    /** "Nothing decided yet": the grey of an unconfirmed appointment. */
    neutral: Palette['primary']
    /** The blue of a confirmed appointment (the face of a solid button, so white text on it stays readable). */
    confirmed: Palette['primary']
    /** The current moment on a calendar: the "now" line. */
    now: Palette['primary']
  }
  interface PaletteOptions {
    priority?: Record<PriorityColorKey, string>
    appointment?: PaletteOptions['primary']
    neutral?: PaletteOptions['primary']
    confirmed?: PaletteOptions['primary']
    now?: PaletteOptions['primary']
  }
}

declare module '@mui/material/styles' {
  interface TypographyVariants {
    /** caption with weight 600: a small section label or a value among captions. */
    captionStrong: CSSProperties
  }
  interface TypographyVariantsOptions {
    captionStrong?: CSSProperties
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    captionStrong: true
  }
}

declare module '@mui/material/Chip' {
  interface ChipPropsColorOverrides {
    neutral: true
    confirmed: true
  }
}

export const drawerWidth = 240

export const theme = createTheme({
  palette: {
    mode: 'light',
    background: {
      default: pageBackground,
      paper: '#ffffff',
    },
    primary: {
      main: blue[500],
      light: blue[400],
      dark: blue[600],
      contrastText: '#ffffff',
    },
    text: {
      primary: slate[900],
      secondary: slate[550],
      // Only for what is switched off, or a decorative edge. Never for text someone has to read: it is 2.6:1.
      disabled: slate[400],
    },
    divider: slate[200],
    success: { main: status.success },
    // The red of the destructive button, so an error message and a delete button are one red (4.6:1 on white, 500 is 3.8:1).
    error: { main: red[600], dark: red[800], light: red[600] },
    warning: { main: status.warning },
    appointment: {
      main: violet[500],
      light: violet[400],
      dark: violet[600],
      contrastText: '#ffffff',
    },
    neutral: {
      main: slate[500],
      light: slate[400],
      dark: slate[900],
      contrastText: '#ffffff',
    },
    confirmed: {
      main: solidBlue.face,
      light: blue[400],
      dark: solidBlue.press,
      contrastText: '#ffffff',
    },
    now: {
      main: orange[500],
      light: orange[400],
      dark: orange[600],
      contrastText: '#ffffff',
    },
    priority: priorityColors,
  },
  typography: {
    fontFamily: 'Inter, system-ui, sans-serif',
    h1: { fontSize: '30px', fontWeight: 700, lineHeight: '38px' },
    h2: { fontSize: '24px', fontWeight: 600, lineHeight: '32px' },
    h3: { fontSize: '20px', fontWeight: 600, lineHeight: '28px' },
    h4: { fontSize: '18px', fontWeight: 600, lineHeight: '26px' },
    h5: { fontSize: '16px', fontWeight: 600, lineHeight: '24px' },
    body1: { fontSize: '14px', fontWeight: 400, lineHeight: '20px' },
    body2: { fontSize: '13px', fontWeight: 400, lineHeight: '18px' },
    // The same sizes at weight 600: a label, a name, a figure that should stand out in running text.
    subtitle1: { fontSize: '14px', fontWeight: 600, lineHeight: '20px' },
    subtitle2: { fontSize: '13px', fontWeight: 600, lineHeight: '18px' },
    caption: { fontSize: '12px', fontWeight: 400, lineHeight: '16px', color: slate[550] },
    captionStrong: { fontSize: '12px', fontWeight: 600, lineHeight: '16px', color: slate[550] },
    overline: { fontSize: '11px', fontWeight: 600, lineHeight: '14px', letterSpacing: '0.5px' },
    button: { textTransform: 'none' },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    // The weight-600 variants stand in for body text, so they are paragraphs (MUI's default is a heading, h6).
    MuiTypography: {
      defaultProps: { variantMapping: { subtitle1: 'p', subtitle2: 'p', captionStrong: 'span' } },
    },
    // Buttons: functional minimalism. Flat faces, one thin soft shadow, rounded corners; feedback comes from colour and a
    // small press. Hierarchy: primary = blue (one per decision point), secondary = white with a visible border, tertiary =
    // plain text, destructive = red (outlined; solid only in the confirmation dialog). Text meets 4.5:1, borders 3:1.
    MuiButton: {
      defaultProps: { disableElevation: true, loadingPosition: 'start' },
      styleOverrides: {
        root: {
          borderRadius: 12,
          fontWeight: 600,
          fontSize: 13,
          textTransform: 'none',
          whiteSpace: 'nowrap',
          transition: `background-color ${motion.fast}, box-shadow ${motion.fast}, border-color ${motion.fast}, transform 80ms`,
          // A visible, branded focus ring for keyboard users (never removed, never only a colour change).
          '&:focus-visible': {
            outline: `2px solid ${blue[600]}`,
            outlineOffset: 2,
          },
          '&.Mui-disabled': {
            opacity: 0.5,
            transform: 'none',
          },
          '@media (prefers-reduced-motion: reduce)': {
            transition: 'none',
            '&:active': { transform: 'none' },
          },
        },
        // Tertiary (links in a table, "Change", "Add executor"): the same muted blue as the solid button, so it doesn't shout
        // among the fields. 4.55:1 on white.
        text: {
          color: solidBlue.face,
          fontSize: 14,
          padding: '8px 12px',
          '&:hover': {
            color: solidBlue.hover,
            backgroundColor: alpha(solidBlue.face, 0.08),
          },
          '&:active': { color: solidBlue.press, backgroundColor: alpha(solidBlue.face, 0.14) },
        },
      },
      variants: [
        // Sizes: medium 40px, small 32px, large 48px. On touch screens the target grows to 44px (Apple HIG / WCAG 2.2): the
        // medium button gets taller, the small one gets an invisible hit area around it. Text buttons (links) stay compact.
        ...(['contained', 'outlined'] as const).flatMap((variant) => [
          { props: { variant }, style: { height: 40, padding: '0 18px', '@media (pointer: coarse)': { height: 44 } } },
          {
            props: { variant, size: 'small' as const },
            style: {
              height: 32,
              padding: '0 12px',
              borderRadius: 10,
              '@media (pointer: coarse)': { height: 32, '&::after': { content: '""', position: 'absolute', inset: '-6px 0' } },
            },
          },
          { props: { variant, size: 'large' as const }, style: { height: 48, padding: '0 24px', fontSize: 15, borderRadius: 14 } },
        ]),

        // A small text button (an inline "Clear all" in a toolbar) is as high as the other small buttons, so it never makes
        // the row it stands in taller than the 40px fields and buttons beside it.
        {
          props: { variant: 'text', size: 'small' },
          style: { height: 32, padding: '0 12px', fontSize: 13, borderRadius: 10 },
        },

        // Primary: a solid blue face (white text 5.2:1) that darkens on hover and press.
        {
          props: { variant: 'contained', color: 'primary' },
          style: solidStyle(solidBlue.face, solidBlue.hover, solidBlue.press),
        },
        // Destructive, solid: the final, confirmed step only (the confirmation dialog). Elsewhere use the outlined one.
        {
          props: { variant: 'contained', color: 'error' },
          style: solidStyle(red[600], red[700], red[800]),
        },

        // Secondary: a white face with a soft grey border, a dark label and a blue icon.
        {
          props: { variant: 'outlined' },
          style: {
            color: slate[900],
            backgroundColor: '#ffffff',
            border: `1px solid ${controlBorder}`,
            boxShadow: `0 1px 1px ${alpha(slate[900], 0.05)}`,
            '& .MuiButton-startIcon, & .MuiButton-endIcon': { color: solidBlue.face },
            '&:hover': { backgroundColor: slate[100], borderColor: slate[400] },
            '&:active': { backgroundColor: slate[200], boxShadow: 'none', transform: 'scale(0.98)' },
            '&.Mui-disabled': { borderColor: slate[200], boxShadow: 'none' },
            '&.MuiButton-loading': { opacity: 1, color: slate[900] },
            '&.MuiButton-loading .MuiButton-loadingIndicator': { color: slate[500] },
          },
        },
        // Tertiary and destructive: red text, no frame (a "Remove" link inside a row).
        {
          props: { variant: 'text', color: 'error' },
          style: {
            color: red[600],
            '&:hover': { color: red[700], backgroundColor: alpha(red[600], 0.08) },
            '&:active': { color: red[800], backgroundColor: alpha(red[600], 0.14) },
          },
        },
        // Destructive, quiet: red text and border on a white face. Clearly "danger", yet it can't be hit by mistake as the
        // main action.
        {
          props: { variant: 'outlined', color: 'error' },
          style: {
            color: red[600],
            borderColor: red[600],
            '& .MuiButton-startIcon, & .MuiButton-endIcon': { color: red[600] },
            '&:hover': { backgroundColor: alpha(red[600], 0.06), borderColor: red[700] },
            '&:active': { backgroundColor: alpha(red[600], 0.12) },
            '&.MuiButton-loading': { color: red[600] },
          },
        },
      ],
    },
    // Icon buttons (row actions, a clear cross): the same branded focus ring as the buttons, for keyboard users. A small one is
    // 30 px, so on a touch screen it gets an invisible 44 px hit area, like the small button.
    MuiIconButton: {
      styleOverrides: {
        root: {
          '&:focus-visible': {
            outline: `2px solid ${blue[600]}`,
            outlineOffset: 2,
          },
          '@media (pointer: coarse)': {
            '&.MuiIconButton-sizeSmall::after': { content: '""', position: 'absolute', inset: -7 },
          },
        },
      },
    },
    // A link in running text or a table: the muted blue of a tertiary button, underlined only under the pointer.
    MuiLink: {
      defaultProps: { underline: 'hover' },
      variants: [
        {
          props: { color: 'primary' },
          style: { color: solidBlue.face, '&:hover': { color: solidBlue.hover } },
        },
      ],
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: slate[600],
          borderRadius: 8,
          padding: '4px 8px',
          fontSize: 12,
          fontWeight: 500,
          lineHeight: '16px',
        },
        arrow: { color: slate[600] },
      },
    },
    // What floats over the page: one shadow (`elevation.high`) and the card radius.
    MuiMenu: {
      styleOverrides: {
        paper: { boxShadow: elevation.high, borderRadius: 12, border: `1px solid ${slate[200]}`, ...thinScrollbar },
        list: { padding: 0 },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: { boxShadow: elevation.high, borderRadius: 12, border: `1px solid ${slate[200]}`, ...thinScrollbar },
      },
    },
    // A checkbox is a rounded box: slate edge (3:1 on white, as the edge is all that shows it) when off, the solid-button
    // blue with a white tick when on. Inside a row of a menu or a list the row already shows the hover.
    MuiCheckbox: {
      defaultProps: {
        icon: createElement(CheckboxUncheckedIcon),
        checkedIcon: createElement(CheckboxCheckedIcon),
        indeterminateIcon: createElement(CheckboxIndeterminateIcon),
      },
      styleOverrides: {
        root: {
          padding: 8,
          color: slate[450],
          transition: `background-color ${motion.fast}`,
          '&:hover': { backgroundColor: alpha(solidBlue.face, 0.08) },
          '.MuiMenuItem-root &:hover, .MuiAutocomplete-option &:hover, .MuiListItemButton-root &:hover': {
            backgroundColor: 'transparent',
          },
          '&.Mui-checked, &.MuiCheckbox-indeterminate': { color: solidBlue.face },
          '&.Mui-focusVisible': { outline: `2px solid ${blue[600]}`, outlineOffset: 1 },
          '&.Mui-disabled': { opacity: 0.5, color: slate[450] },
          '&.Mui-checked.Mui-disabled': { color: solidBlue.face },
        },
        sizeSmall: { padding: 4, '& .MuiSvgIcon-root': { fontSize: 22 } },
      },
    },
    // A dialog: a heading (h4), the content, and a row of buttons at the right: the secondary one (Cancel) first, the primary
    // one last. The buttons are 8 px apart (not MUI's own margin), 24 px from the edges.
    MuiDialog: {
      styleOverrides: { paper: { boxShadow: elevation.high, borderRadius: 12 } },
    },
    MuiDialogTitle: {
      defaultProps: { variant: 'h4' },
      styleOverrides: { root: { padding: '24px 24px 16px' } },
    },
    MuiDialogActions: {
      defaultProps: { disableSpacing: true },
      styleOverrides: { root: { padding: '8px 24px 24px', gap: 8 } },
    },
    // A segmented control is one piece: no shadows or press effect on its buttons.
    MuiButtonGroup: {
      styleOverrides: {
        root: {
          '& .MuiButton-root, & .MuiButton-root:hover, & .MuiButton-root:active': {
            boxShadow: 'none',
            transform: 'none',
          },
        },
      },
    },
    // Switch (an on/off setting or a view option that applies at once): a 36x20 pill. Off: a mid-grey track (3:1 against the
    // page) and a white thumb; on: the blue of the primary button. Always used through `ToggleSwitch`, with a visible label.
    MuiSwitch: {
      styleOverrides: {
        root: {
          width: 36,
          height: 20,
          padding: 0,
          overflow: 'visible',
          '&:has(.Mui-focusVisible)': {
            outline: `2px solid ${blue[600]}`,
            outlineOffset: 2,
            borderRadius: 10,
          },
        },
        switchBase: {
          padding: 2,
          transitionDuration: motion.base,
          '&.Mui-checked': {
            transform: 'translateX(16px)',
            color: '#ffffff',
            '& + .MuiSwitch-track': { backgroundColor: solidBlue.face, opacity: 1 },
            '&:hover + .MuiSwitch-track': { backgroundColor: solidBlue.hover },
          },
          '&:hover + .MuiSwitch-track': { backgroundColor: slate[500] },
          '&.Mui-disabled, &.Mui-checked.Mui-disabled': {
            color: '#ffffff',
            '& + .MuiSwitch-track': { backgroundColor: slate[300], opacity: 1 },
          },
          '&.Mui-checked.Mui-disabled + .MuiSwitch-track': { backgroundColor: alpha(solidBlue.face, 0.45), opacity: 1 },
          '@media (prefers-reduced-motion: reduce)': { transitionDuration: '0ms' },
        },
        thumb: {
          width: 16,
          height: 16,
          boxShadow: `0 1px 2px ${alpha(slate[900], 0.3)}`,
        },
        track: {
          borderRadius: 10,
          backgroundColor: slate[450],
          opacity: 1,
          transition: `background-color ${motion.base}`,
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        },
      },
    },
    // Toggle buttons (segmented choices): the selected one is tinted blue, not a second solid primary.
    MuiToggleButton: {
      styleOverrides: {
        root: {
          // As tall as the inputs and buttons it stands beside (small: the small button).
          height: 40,
          padding: '0 12px',
          '&.MuiToggleButton-sizeSmall': { height: 32 },
          textTransform: 'none',
          fontWeight: 600,
          fontSize: 13,
          color: slate[900],
          '&.Mui-selected': {
            color: blue[700],
            backgroundColor: alpha(blue[600], 0.12),
            '&:hover': { backgroundColor: alpha(blue[600], 0.18) },
          },
        },
      },
    },
    // Page numbers: plain round items, the current one a solid blue disc (the face of the primary button). Always used
    // through `Pagination` (src/components/Pagination.tsx), never `TablePagination`.
    MuiPaginationItem: {
      styleOverrides: {
        root: {
          width: 32,
          height: 32,
          margin: 0,
          fontSize: 13,
          fontWeight: 500,
          color: slate[900],
          '&:hover': { backgroundColor: slate[100] },
          '&:focus-visible': { outline: `2px solid ${blue[500]}`, outlineOffset: 2 },
          '&.Mui-selected': {
            color: '#ffffff',
            backgroundColor: solidBlue.face,
            fontWeight: 600,
            '&:hover': { backgroundColor: solidBlue.hover },
          },
          '&.Mui-disabled': { opacity: 1, color: slate[400] },
        },
        ellipsis: { color: slate[500], height: 32 },
        icon: { color: 'inherit' },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          border: `1px solid ${slate[200]}`,
          backgroundImage: 'none',
        },
        rounded: {
          borderRadius: 12,
        },
        elevation1: {
          boxShadow: elevation.mid,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: '#ffffff',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: controlBorder,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: slate[400],
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: blue[500],
            borderWidth: 1,
            boxShadow: `0 0 0 3px ${alpha(blue[500], 0.15)}`,
          },
        },
        input: {
          // 38px high (a 20px line and 9px above and below): the one height of every field in a form. Toolbars are the exception, see `toolbarFieldSx`.
          padding: '9px 14px',
          // A value that does not fit ends in "…" while the field is not focused (the browser shows the whole text when it is).
          textOverflow: 'ellipsis',
          '&::placeholder': {
            color: slate[500],
            opacity: 1,
          },
        },
      },
    },
    // The date field of the pickers (`AppDatePicker`): the same box as `AppTimeField` beside it in the forms — 38px high,
    // a slate border, 8px corners, a blue ring when focused — instead of the picker's own 53px tall box with a dark border.
    MuiPickersOutlinedInput: {
      styleOverrides: {
        root: {
          height: 38,
          borderRadius: 8,
          backgroundColor: '#ffffff',
          '& .MuiPickersOutlinedInput-notchedOutline': {
            borderColor: controlBorder,
          },
          '&:hover .MuiPickersOutlinedInput-notchedOutline': {
            borderColor: slate[400],
          },
          '&.Mui-focused .MuiPickersOutlinedInput-notchedOutline': {
            borderColor: blue[500],
            borderWidth: 1,
            boxShadow: `0 0 0 3px ${alpha(blue[500], 0.15)}`,
          },
        },
        sectionsContainer: {
          paddingTop: 0,
          paddingBottom: 0,
        },
      },
    },
    // MUI opens a select's list over the field so the picked item sits on it; the list goes under the field instead, like the
    // search dropdowns (`Autocomplete`), and a long one (years) stops at 40% of the screen and scrolls.
    MuiSelect: {
      defaultProps: {
        MenuProps: {
          anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
          transformOrigin: { vertical: 'top', horizontal: 'left' },
          slotProps: { paper: { sx: { mt: 0.5, maxHeight: '40vh' } } },
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        paper: { boxShadow: elevation.high, borderRadius: 12, border: `1px solid ${slate[200]}` },
        // The row height is set here, not on `option`: MUI sizes its options from the listbox's own rule (and drops the
        // minimum at the `sm` breakpoint), which a rule on the option alone does not beat. A row with a checkbox carries a
        // box of its own, so it is a step lower than a plain one.
        listbox: {
          padding: 0,
          ...thinScrollbar,
          '& .MuiAutocomplete-option': {
            minHeight: 40,
            '@media (min-width:600px)': { minHeight: 40 },
            '&:has(> .MuiCheckbox-root:first-of-type)': { minHeight: 44, '@media (min-width:600px)': { minHeight: 44 } },
          },
        },
        // The same rows as `MuiMenuItem`: full width, a hairline between them, light grey under the pointer, a blue wash
        // and bold blue text when picked.
        option: {
          position: 'relative',
          paddingLeft: 16,
          paddingRight: 16,
          '&:not(:last-child)::after': rowDivider,
          '&.Mui-focused, &[data-focus="true"]': { backgroundColor: slate[100] },
          '&[aria-selected="true"]': {
            backgroundColor: alpha(blue[600], 0.07),
            color: blue[700],
            fontWeight: 600,
            '&.Mui-focused, &[data-focus="true"]': { backgroundColor: alpha(blue[600], 0.12) },
          },
          '& > .MuiCheckbox-root:first-of-type': { marginLeft: -4 },
        },
        inputRoot: {
          paddingTop: 0,
          paddingBottom: 0,
          '& .MuiAutocomplete-input': {
            paddingTop: '9px',
            paddingBottom: '9px',
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontSize: '13px',
          fontWeight: 500,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
        },
      },
      variants: [
        // A filter pill (`FilterChip`, a medium outlined chip): as high as the search field and the buttons beside it (40px, the
        // medium button's corners), a white face with a soft border; once something is picked it is tinted blue. Small outlined
        // chips are plain tags and keep MUI's look.
        {
          props: { variant: 'outlined', color: 'default', size: 'medium' },
          style: {
            height: 40,
            minWidth: FILTER_PILL_MIN_WIDTH,
            justifyContent: 'center',
            borderRadius: 12,
            color: slate[900],
            backgroundColor: '#ffffff',
            borderColor: controlBorder,
            '&:hover, &:focus-visible': { backgroundColor: slate[100], borderColor: slate[400] },
            '&:focus-visible': { outline: `2px solid ${blue[600]}`, outlineOffset: 2 },
          },
        },
        {
          props: { variant: 'outlined', color: 'primary', size: 'medium' },
          style: {
            height: 40,
            minWidth: FILTER_PILL_MIN_WIDTH,
            justifyContent: 'center',
            borderRadius: 12,
            color: blue[700],
            backgroundColor: alpha(blue[600], 0.08),
            borderColor: alpha(blue[600], 0.4),
            '&:hover, &:focus-visible': { backgroundColor: alpha(blue[600], 0.14) },
            '&:focus-visible': { outline: `2px solid ${blue[600]}`, outlineOffset: 2 },
            '& .MuiChip-deleteIcon': { color: blue[700], opacity: 0.7, '&:hover': { color: blue[800], opacity: 1 } },
          },
        },
      ],
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: '#ffffff',
          color: slate[900],
          borderBottom: `1px solid ${slate[200]}`,
          boxShadow: 'none',
        },
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: {
          border: tableBorder,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: ({ theme }) => ({
          backgroundColor: theme.palette.background.default,
          borderBottom: tableBorder,
          fontWeight: 600,
          color: slate[900],
        }),
        root: {
          borderBottom: `1px solid ${slate[200]}`,
          // Amounts, dates and numbers line up in a column.
          fontVariantNumeric: 'tabular-nums',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#ffffff',
          borderRight: `1px solid ${slate[200]}`,
          backgroundImage: 'none',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          margin: '4px 8px',
          width: 'auto',
          color: slate[500],
          '&:hover': {
            backgroundColor: slate[100],
            color: slate[900],
          },
          '&.Mui-selected': {
            backgroundColor: alpha(blue[500], 0.1),
            color: blue[600],
            '&:hover': {
              backgroundColor: alpha(blue[500], 0.15),
            },
          },
          '&.Mui-disabled': {
            opacity: 0.5,
          },
        },
      },
    },
    MuiListItemIcon: {
      styleOverrides: {
        root: {
          minWidth: 32,
          color: 'inherit',
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${slate[200]}`,
          minHeight: 44,
        },
        indicator: {
          backgroundColor: blue[500],
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 44,
          textTransform: 'none',
          fontWeight: 600,
          color: slate[500],
          '&.Mui-selected': {
            color: blue[600],
          },
          '&.Mui-disabled': {
            color: slate[400],
          },
        },
      },
    },
    MuiPickerDay: {
      styleOverrides: {
        root: {
          fontWeight: 500,
          '&:hover': {
            backgroundColor: slate[50],
          },
          '&.Mui-selected': {
            backgroundColor: blue[500],
            '&:hover': {
              backgroundColor: blue[600],
            },
            '&:focus': {
              backgroundColor: blue[500],
            },
          },
        },
      },
    },
    MuiPickerPopper: {
      styleOverrides: {
        paper: {
          borderRadius: 12,
        },
      },
    },
    // A row of a list that floats: full width, 40px (44px with a checkbox), a hairline between rows, the text 16px from the edge (a leading checkbox
    // is pulled back so its box lines up with the panel's title). Hover is light grey (slate-100) everywhere; the picked row
    // is a faint blue wash with bold blue text (blue-700 on it is 5.5:1), kept light so several picked rows don't turn the
    // panel into blue blocks.
    MuiMenuItem: {
      styleOverrides: {
        root: {
          paddingLeft: 16,
          paddingRight: 16,
          color: slate[900],
          transition: `background-color ${motion.fast}`,
          '&:not(:last-child)::after': rowDivider,
          '&:hover, &.Mui-focusVisible': { backgroundColor: slate[100] },
          '&.Mui-selected': {
            backgroundColor: alpha(blue[600], 0.07),
            color: blue[700],
            fontWeight: 600,
            '&:hover, &.Mui-focusVisible': { backgroundColor: alpha(blue[600], 0.12) },
          },
          '& > .MuiCheckbox-root:first-of-type': { marginLeft: -4 },
          // Tripled class: MUI's own `minHeight: auto` from the `sm` breakpoint would win over fewer. A row with a checkbox
          // carries a box of its own, so it is a step lower than a plain one.
          '&&&': { minHeight: 40 },
          '&&&:has(> .MuiCheckbox-root:first-of-type)': { minHeight: 44 },
        },
      },
    },
  },
})

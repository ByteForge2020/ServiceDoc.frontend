import SvgIcon, { type SvgIconProps } from '@mui/material/SvgIcon'

// The box is drawn here, not in the theme's CSS, because MUI's own checkbox glyph has sharp corners. The colours come
// from `currentColor`, which `MuiCheckbox` in `theme.ts` sets for each state.
const CHECK_PATH = 'M7.5 12.5l3.2 3.2 5.8-6.4'

export function CheckboxUncheckedIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
    </SvgIcon>
  )
}

export function CheckboxCheckedIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor" />
      <path d={CHECK_PATH} fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </SvgIcon>
  )
}

export function CheckboxIndeterminateIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor" />
      <path d="M7.5 12h9" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
    </SvgIcon>
  )
}

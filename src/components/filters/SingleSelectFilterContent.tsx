import type { ReactNode } from 'react'
import MenuItem from '@mui/material/MenuItem'
import MenuList from '@mui/material/MenuList'
import Typography from '@mui/material/Typography'

export interface SingleSelectFilterOption {
  id: string
  label: string
  /** Before the label: a colour dot, an icon. */
  adornment?: ReactNode
  /** How many items the option would show, at the right edge. */
  count?: number
}

interface SingleSelectFilterContentProps {
  options: SingleSelectFilterOption[]
  selectedId: string | undefined
  onChange: (id: string | undefined) => void
}

/** The content of a `FilterChip` that picks one option; picking the picked one again switches the filter off. */
export function SingleSelectFilterContent({ options, selectedId, onChange }: SingleSelectFilterContentProps) {
  return (
    <MenuList disablePadding>
      {options.map((option) => {
        const selected = option.id === selectedId

        return (
          <MenuItem
            key={option.id}
            role="menuitemradio"
            aria-checked={selected}
            selected={selected}
            onClick={() => onChange(selected ? undefined : option.id)}
            sx={{ gap: 1 }}
          >
            {option.adornment}
            <Typography variant="inherit" noWrap sx={{ flex: 1 }}>
              {option.label}
            </Typography>
            {option.count !== undefined && (
              <Typography variant="body2" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                {option.count}
              </Typography>
            )}
          </MenuItem>
        )
      })}
    </MenuList>
  )
}

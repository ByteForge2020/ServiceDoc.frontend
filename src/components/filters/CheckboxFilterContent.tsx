import Checkbox from '@mui/material/Checkbox'
import MenuItem from '@mui/material/MenuItem'
import MenuList from '@mui/material/MenuList'

export interface CheckboxFilterOption {
  id: string
  label: string
}

interface CheckboxFilterContentProps {
  options: CheckboxFilterOption[]
  selectedIds: string[]
  onChange: (ids: string[]) => void
}

/** The content of a `FilterChip` that picks any number of options; none picked means the filter is off. */
export function CheckboxFilterContent({ options, selectedIds, onChange }: CheckboxFilterContentProps) {
  function toggle(id: string) {
    onChange(selectedIds.includes(id) ? selectedIds.filter((selectedId) => selectedId !== id) : [...selectedIds, id])
  }

  return (
    <MenuList disablePadding>
      {options.map((option) => {
        const checked = selectedIds.includes(option.id)

        return (
          <MenuItem key={option.id} role="menuitemcheckbox" aria-checked={checked} selected={checked} onClick={() => toggle(option.id)}>
            <Checkbox size="small" checked={checked} tabIndex={-1} disableRipple sx={{ mr: 1 }} />
            {option.label}
          </MenuItem>
        )
      })}
    </MenuList>
  )
}

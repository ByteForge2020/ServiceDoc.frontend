import Avatar from '@mui/material/Avatar'
import { technicianAvatar } from '../theme'

// Sides on the spacing scale, in theme spacing units: 24 px beside a line of small text, 32 px in a list row.
const SIDE = { small: 3, medium: 4 } as const

interface InitialsAvatarProps {
  /** The letters to show, already cut ("TA"); the person's full name goes in `title`. */
  initials: string
  title?: string
  size?: keyof typeof SIDE
}

/**
 * A person as their initials on a solid blue tint (dark blue letters, 5.6:1). The tint is solid, not translucent, so avatars
 * that overlap in an `AvatarGroup` hide each other cleanly. White letters on the brand blue do not reach 4.5:1.
 */
export function InitialsAvatar({ initials, title, size = 'small' }: InitialsAvatarProps) {
  return (
    <Avatar
      alt={title}
      title={title}
      sx={(theme) => ({
        width: theme.spacing(SIDE[size]),
        height: theme.spacing(SIDE[size]),
        ...theme.typography.overline,
        letterSpacing: 0,
        bgcolor: technicianAvatar.bg,
        color: technicianAvatar.fg,
      })}
    >
      {initials}
    </Avatar>
  )
}

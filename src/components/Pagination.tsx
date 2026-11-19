import MuiPagination from '@mui/material/Pagination'
import Stack from '@mui/material/Stack'
import { useTranslation } from 'react-i18next'

interface PaginationProps {
  /** The current page, 1-based. */
  page: number
  /** The number of rows on the server, not the number of pages. */
  totalCount: number
  pageSize: number
  onChange: (page: number) => void
}

/**
 * The only way to page a list or a table: `‹ 1 2 3 4 5 … 1271 ›` (round items, the current page a solid blue disc).
 * Put it below the table, outside its frame, centred. It takes up no room when everything fits on one page.
 */
export function Pagination({ page, totalCount, pageSize, onChange }: PaginationProps) {
  const { t } = useTranslation()
  const pageCount = Math.ceil(totalCount / pageSize)

  if (pageCount <= 1) {
    return null
  }

  return (
    <Stack sx={{ alignItems: 'center' }}>
      <MuiPagination
        count={pageCount}
        page={page}
        onChange={(_event, value) => onChange(value)}
        shape="circular"
        aria-label={t('pagination.label')}
        getItemAriaLabel={(type, itemPage, selected) => {
          if (type === 'previous') return t('pagination.previous')
          if (type === 'next') return t('pagination.next')
          if (type === 'page') return t(selected ? 'pagination.currentPage' : 'pagination.page', { page: itemPage })
          return ''
        }}
      />
    </Stack>
  )
}

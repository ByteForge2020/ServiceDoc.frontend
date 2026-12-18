import BlockIcon from '@mui/icons-material/Block'
import DeleteOutlineIcon from '@mui/icons-material/Delete'
import RestoreIcon from '@mui/icons-material/Restore'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CellNumberStepper } from '../../../../components/form/CellNumberStepper'
import { ToggleSwitch } from '../../../../components/form/ToggleSwitch'
import { useToasters } from '../../../../app/toasters/useToasters'
import { useConfirm } from '../../../../app/confirm/useConfirm'
import type { DiscountType } from '../../../../app/shop/shopApi'
import { formatFixedDecimal } from '../../../../utils/decimalInput'
import { FIELD_LIMITS } from '../../../../utils/fieldLimits'
import {
  calculateDiscountAmount,
  calculateTax,
  createEstimateItemRow,
  isCountedItem,
  resolveItemPatch,
  type EstimateItemRow,
} from '../../workOrderForm'
import { MAX_QUANTITY } from '../../estimateLimits'
import { CostCell } from './CostCell'
import { DiscountField } from './DiscountField'
import { EstimateSummary } from './EstimateSummary'
import { ExecutorsCell } from './ExecutorsCell'
import { RejectServiceDialog } from './RejectServiceDialog'
import { SearchInputDropdown } from './SearchInputDropdown'

interface EstimateTabProps {
  items: EstimateItemRow[]
  onItemsChange: (items: EstimateItemRow[]) => void
  /** How every row's discount is read, fixed on the order when it is created. */
  discountType: DiscountType
  /** The order's tax rate in percent, null for none: every row's tax is worked out from its total at this rate. */
  taxPercent: number | null
}

// Column widths in px. Cost holds the type toggle plus hours x rate. Discount holds "-100%" plus its money equivalent, and total (with the tax under it) can reach hundreds of billions.
const COLUMN_WIDTH = {
  name: 380,
  executors: 208,
  cost: 316,
  quantity: 96,
  discount: 150,
  total: 176,
  actions: 96,
}
// A numeric column's title ends where its numbers end: the cell padding plus the input's own padding.
const NUMERIC_HEAD_SX = { textAlign: 'right', pr: '30px' } as const
// Keeps a unit with its number ("1 221,00 р.") when a line would wrap.
const NBSP = String.fromCharCode(160)
// Inputs in the table have no border at rest, so the rows read as a table rather than a stack of forms. A light fill on
// hover and a border on focus show where one can type; an error stays outlined; on touch screens (no hover) a faint
// border stays, otherwise the fields would pass for plain text.
const QUIET_INPUTS_SX = {
  '& .MuiOutlinedInput-root': {
    bgcolor: 'transparent',
    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent' },
    '@media (hover: none)': { '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' } },
    '&:hover': { bgcolor: 'action.hover' },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent' },
    '&.Mui-focused': { bgcolor: 'background.paper' },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main' },
    '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: 'error.main' },
  },
} as const
const TABLE_MIN_WIDTH =Object.values(COLUMN_WIDTH).reduce((sum, width) => sum + width, 0)

// Putting an item back forgets why it was rejected.
const RESTORED: Partial<EstimateItemRow> = { status: 'Draft', rejectionReason: '' }

export function EstimateTab({ items, onItemsChange, discountType, taxPercent }: EstimateTabProps) {
  const { t } = useTranslation()
  const confirm = useConfirm()
  const toasters = useToasters()
  // Rejected rows are hidden by default (they take part in nothing); the switch brings them back, struck through.
  const [showRejected, setShowRejected] = useState(false)
  const [rejecting, setRejecting] = useState<{ key: string; name: string } | null>(null)
  const rejectedCount = items.filter((item) => !isCountedItem(item)).length
  // With nothing rejected there is nothing to show, whatever the switch was left at.
  const visibleItems = showRejected ? items : items.filter(isCountedItem)

  // Removing a row throws away its amounts and executors, so it is confirmed first.
  function confirmRemove(name: string): Promise<boolean> {
    const label = name.trim() || t('estimate.unnamedItem')

    return confirm({
      title: t('estimate.removeTitle'),
      message: t('estimate.removeConfirm', { name: label }),
      confirmLabel: t('estimate.removeConfirmLabel'),
      destructive: true,
    })
  }

  function updateItem(key: string, patch: Partial<EstimateItemRow>) {
    onItemsChange(items.map((item) => (item.key === key ? { ...item, ...patch } : item)))
  }

  function rejectItem(key: string, reason: string) {
    setRejecting(null)
    updateItem(key, { status: 'Rejected', rejectionReason: reason })
    // The row leaves the list at once: say where it went, and let the click be taken back.
    if (!showRejected) {
      toasters.info(t('estimate.rejectedHidden'), {
        label: t('estimate.undo'),
        onClick: () => updateItem(key, RESTORED),
      })
    }
  }

  return (
    // The gap under the table is the card's own bottom padding (32px), so the button sits evenly between them.
    <Stack spacing={4}>
      {items.length > 0 && (
        <Stack spacing={1.5}>
          {/* A view option for the table below, so it sits right above it, at its right edge. It is always there (disabled
              at zero) so the table does not jump when the first row is rejected. */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <ToggleSwitch
              checked={showRejected && rejectedCount > 0}
              onChange={setShowRejected}
              disabled={rejectedCount === 0}
              label={t('estimate.showRejected', { count: rejectedCount })}
            />
          </Box>

          {visibleItems.length > 0 && (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '12px' }}>
              {/* Fixed layout: a column keeps its width whatever its inputs hold; a narrow screen scrolls sideways. */}
              <Table size="small" sx={{ tableLayout: 'fixed', minWidth: TABLE_MIN_WIDTH, ...QUIET_INPUTS_SX }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: COLUMN_WIDTH.name }}>{t('estimate.name')}</TableCell>
                    <TableCell sx={{ width: COLUMN_WIDTH.executors }}>{t('estimate.executors.title')}</TableCell>
                    <TableCell sx={{ width: COLUMN_WIDTH.cost }}>
                      {/* "Type" over the toggle at the left, "Cost" over the amount at the right (its text ends where the input's does). */}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>{t('estimate.costType')}</span>
                        <Box component="span" sx={{ pr: '14px' }}>
                          {t('estimate.cost')}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ width: COLUMN_WIDTH.quantity, ...NUMERIC_HEAD_SX }}>{t('estimate.quantity')}</TableCell>
                    <TableCell sx={{ width: COLUMN_WIDTH.discount, ...NUMERIC_HEAD_SX }}>{t('estimate.discount')}</TableCell>
                    <TableCell sx={{ width: COLUMN_WIDTH.total, textAlign: 'right' }}>{t('estimate.total')}</TableCell>
                    <TableCell sx={{ width: COLUMN_WIDTH.actions }} />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visibleItems.map((item) => (
                    <EstimateItemRowView
                      key={item.key}
                      row={item}
                      discountType={discountType}
                      taxPercent={taxPercent}
                      onReject={() => setRejecting({ key: item.key, name: item.name })}
                      onRestore={() => updateItem(item.key, RESTORED)}
                      onChange={(patch) => updateItem(item.key, patch)}
                      onRemove={async () => {
                        if (await confirmRemove(item.name)) {
                          onItemsChange(items.filter((other) => other.key !== item.key))
                        }
                      }}
                    />
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Stack>
      )}

      {/* The button and the sums share one line, centred on it, so they read as one footer. */}
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 3 }}>
        <Box sx={{ width: 360, maxWidth: '100%' }}>
          <SearchInputDropdown
            excludedNames={items.map((item) => item.name)}
            onSelect={(picked) => onItemsChange([...items, createEstimateItemRow(picked.name, picked)])}
          />
        </Box>
        {items.length > 0 && <EstimateSummary items={items} taxPercent={taxPercent} />}
      </Stack>

      {rejecting && (
        <RejectServiceDialog
          name={rejecting.name}
          onConfirm={(reason) => rejectItem(rejecting.key, reason)}
          onClose={() => setRejecting(null)}
        />
      )}
    </Stack>
  )
}

interface EstimateItemRowViewProps {
  row: EstimateItemRow
  discountType: DiscountType
  taxPercent: number | null
  onChange: (patch: Partial<EstimateItemRow>) => void
  onRemove: () => void | Promise<void>
  onReject: () => void | Promise<void>
  onRestore: () => void
}

function EstimateItemRowView({
  row,
  discountType,
  taxPercent,
  onChange,
  onRemove,
  onReject,
  onRestore,
}: EstimateItemRowViewProps) {
  const isRejected = !isCountedItem(row)
  // A rejected row is counted nowhere, so its figures are struck through, "0,00 р." included.
  const strike = isRejected ? 'line-through' : 'none'
  const { t, i18n } = useTranslation()
  // "1 221,00 р.": one format for every amount in the column; a non-breaking space keeps the unit with its number.
  const formatAmount = (value: string) => {
    const formatted = formatFixedDecimal(value, i18n.language, 2)
    return formatted === null ? null : `${formatted}${NBSP}${t('estimate.currencyShort')}`
  }
  // A row with no amount yet shows zero, in light grey, so the column has a number on every line.
  const filledTotalText = formatAmount(row.total)
  const totalText = filledTotalText ?? formatAmount('0')
  const formattedTax = formatAmount(calculateTax(row.total, taxPercent))
  const taxText = formattedTax !== null ? `${t('estimate.tax')}${NBSP}${formattedTax}` : null

  // Routes every amount edit through the shared rule that keeps price, quantity, discount and total in step.
  function change(patch: Partial<EstimateItemRow>) {
    onChange(resolveItemPatch(row, patch, discountType))
  }

  return (
    <TableRow>
      <TableCell>
        <TextField
          size="small"
          variant="outlined"
          fullWidth
          value={row.name}
          onChange={(event) => onChange({ name: event.target.value })}
          placeholder={t('estimate.name')}
          slotProps={{ htmlInput: { 'aria-label': t('estimate.name'), maxLength: FIELD_LIMITS.estimateItemName } }}
        />
      </TableCell>
      <TableCell>
        <ExecutorsCell executors={row.executors} onChange={(executors) => onChange({ executors })} />
      </TableCell>
      <TableCell>
        <CostCell row={row} onChange={change} />
      </TableCell>
      <TableCell>
        <CellNumberStepper
          value={row.quantity}
          onChange={(value) => change({ quantity: value })}
          ariaLabel={t('estimate.quantity')}
          max={MAX_QUANTITY}
        />
      </TableCell>
      <TableCell>
        <DiscountField
          value={row.discount}
          onChange={(value) => change({ discount: value })}
          discountType={discountType}
          moneyEquivalent={calculateDiscountAmount(row, discountType)}
          ariaLabel={t('estimate.discount')}
        />
      </TableCell>
      {/* Always calculated: price x quantity minus the discount. Plain text, not a field: it can't be edited. */}
      <TableCell>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            justifyContent: 'center',
            // Exactly as tall as the row's inputs: the amount and its tax line (36px) fit inside, so a tax never stretches the row.
            height: 38,
            fontVariantNumeric: 'tabular-nums',
            whiteSpace: 'nowrap',
          }}
        >
          <Typography
            variant="h5"
            component="div"
            aria-label={t('estimate.total')}
            sx={{
              fontWeight: 600,
              lineHeight: '22px',
              textDecoration: strike,
              color: filledTotalText === null || isRejected ? 'text.disabled' : 'text.primary',
            }}
          >
            {totalText}
          </Typography>
          {/* The row's own tax, under the amount; none (no rate, or the total is empty) leaves no line at all. */}
          {filledTotalText && taxText && (
            <Typography variant="caption" component="div" sx={{ color: 'text.disabled', fontSize: '11px', lineHeight: '14px', textDecoration: strike }}>
              {taxText}
            </Typography>
          )}
        </Box>
      </TableCell>
      <TableCell>
        <Stack direction="row" spacing={0}>
          {isRejected ? (
            <Tooltip title={t('estimate.restoreTooltip')}>
              <IconButton size="small" onClick={onRestore} aria-label={t('estimate.restoreAria')}>
                <RestoreIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          ) : (
            <Tooltip title={t('estimate.rejectTooltip')}>
              <IconButton size="small" onClick={onReject} aria-label={t('estimate.rejectAria')}>
                <BlockIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title={t('estimate.removeTooltip')}>
            <IconButton size="small" onClick={onRemove} aria-label={t('estimate.removeAria')}>
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </TableCell>
    </TableRow>
  )
}

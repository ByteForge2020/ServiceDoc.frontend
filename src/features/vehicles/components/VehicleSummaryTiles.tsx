import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined'
import Box from '@mui/material/Box'
import { useTranslation } from 'react-i18next'
import { PriorityDot } from '../../../components/PriorityDot'
import { StatTile } from '../../../components/StatTile'
import { ALL_PRIORITIES } from '../priorityFilter'
import type { VehiclePrioritySummary } from '../types'

interface VehicleSummaryTilesProps {
  summary: VehiclePrioritySummary[]
  selected: string
  onSelect: (key: string) => void
}

/** One tile per priority (and "no priority") with how many vehicles it holds, and one for all of them. Pressing one filters the grid. */
export function VehicleSummaryTiles({ summary, selected, onSelect }: VehicleSummaryTilesProps) {
  const { t } = useTranslation()
  const total = summary.reduce((sum, item) => sum + item.count, 0)

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 2 }}>
      <StatTile
        label={t('vehicles.tiles.all')}
        value={total}
        indicator={<DirectionsCarOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />}
        selected={selected === ALL_PRIORITIES}
        onClick={() => onSelect(ALL_PRIORITIES)}
      />
      {summary.map((item) => (
        <StatTile
          key={item.key}
          label={item.name ?? t('vehicles.noPriority')}
          value={item.count}
          indicator={
            item.colorKey ? (
              <PriorityDot colorKey={item.colorKey} />
            ) : (
              <Box
                component="span"
                sx={{ display: 'block', width: 16, height: 16, borderRadius: '50%', border: 2, borderColor: 'text.disabled' }}
              />
            )
          }
          selected={selected === item.key}
          onClick={() => onSelect(selected === item.key ? ALL_PRIORITIES : item.key)}
        />
      ))}
    </Box>
  )
}

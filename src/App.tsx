import { type ReactNode, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  AccessTimeRounded,
  CallEndRounded,
  GroupsRounded,
  PaletteRounded,
  PhoneInTalkRounded,
  SignalCellularAltRounded,
  TimelineRounded,
  TrendingDownRounded,
} from '@mui/icons-material'
import {
  Box,
  Chip,
  CssBaseline,
  Divider,
  Paper,
  Stack,
  ThemeProvider,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  createTheme,
} from '@mui/material'
import './App.css'

type TimeRange = 'today' | 'week' | 'month'

type ColorSegment = {
  name: string
  calls: number
  avgDuration: number
  dropUnder30: number
  dropUnder60: number
  color: string
}

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1c6b7a',
      dark: '#124b56',
      light: '#d8eef2',
    },
    secondary: {
      main: '#c65a45',
    },
    background: {
      default: '#f6f7f3',
      paper: '#ffffff',
    },
    text: {
      primary: '#172126',
      secondary: '#617079',
    },
    success: {
      main: '#3e7f59',
    },
    warning: {
      main: '#b87920',
    },
    error: {
      main: '#b84a4a',
    },
  },
  typography: {
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: {
      fontSize: 'clamp(2rem, 4vw, 4rem)',
      lineHeight: 1,
      fontWeight: 800,
      letterSpacing: 0,
    },
    h2: {
      fontWeight: 760,
      letterSpacing: 0,
    },
    h3: {
      fontWeight: 720,
      letterSpacing: 0,
    },
    button: {
      letterSpacing: 0,
      textTransform: 'none',
      fontWeight: 700,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
        },
      },
    },
  },
})

const colorSegments: ColorSegment[] = [
  {
    name: 'Teal',
    calls: 168,
    avgDuration: 5.8,
    dropUnder30: 16,
    dropUnder60: 29,
    color: '#1c7f76',
  },
  {
    name: 'Coral',
    calls: 132,
    avgDuration: 4.6,
    dropUnder30: 23,
    dropUnder60: 37,
    color: '#d2674b',
  },
  {
    name: 'Gold',
    calls: 118,
    avgDuration: 6.4,
    dropUnder30: 11,
    dropUnder60: 24,
    color: '#c7902c',
  },
  {
    name: 'Indigo',
    calls: 96,
    avgDuration: 7.1,
    dropUnder30: 8,
    dropUnder60: 18,
    color: '#5667a8',
  },
  {
    name: 'Rose',
    calls: 74,
    avgDuration: 3.9,
    dropUnder30: 19,
    dropUnder60: 31,
    color: '#bd5571',
  },
]

const callTrend = [
  { day: 'Mon', calls: 72, avgDuration: 4.8, dropped30: 11, dropped60: 19 },
  { day: 'Tue', calls: 84, avgDuration: 5.2, dropped30: 10, dropped60: 21 },
  { day: 'Wed', calls: 91, avgDuration: 5.9, dropped30: 8, dropped60: 17 },
  { day: 'Thu', calls: 88, avgDuration: 6.1, dropped30: 9, dropped60: 18 },
  { day: 'Fri', calls: 105, avgDuration: 5.6, dropped30: 15, dropped60: 24 },
  { day: 'Sat', calls: 65, avgDuration: 4.9, dropped30: 12, dropped60: 20 },
  { day: 'Sun', calls: 83, avgDuration: 6.8, dropped30: 7, dropped60: 14 },
]

const durationBuckets = [
  { bucket: '<30s', calls: 61, fill: '#b84a4a' },
  { bucket: '30-60s', calls: 98, fill: '#d2674b' },
  { bucket: '1-3m', calls: 164, fill: '#c7902c' },
  { bucket: '3-7m', calls: 178, fill: '#1c7f76' },
  { bucket: '7m+', calls: 87, fill: '#5667a8' },
]

const channelPerformance = [
  { channel: 'Support line', answered: 214, missed: 28 },
  { channel: 'Campaign line', answered: 152, missed: 23 },
  { channel: 'Partner referrals', answered: 97, missed: 11 },
  { channel: 'Follow-ups', answered: 74, missed: 8 },
]

const rangeMultipliers: Record<TimeRange, number> = {
  today: 0.16,
  week: 1,
  month: 4.1,
}

const rangeLabels: Record<TimeRange, string> = {
  today: 'Today',
  week: 'This week',
  month: 'This month',
}

const compactNumber = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
})

function formatCount(value: number) {
  return compactNumber.format(Math.round(value))
}

function App() {
  const [range, setRange] = useState<TimeRange>('week')

  const multiplier = rangeMultipliers[range]
  const adjustedSegments = useMemo(
    () =>
      colorSegments.map((segment) => ({
        ...segment,
        calls: Math.round(segment.calls * multiplier),
        dropUnder30: Math.round(segment.dropUnder30 * multiplier),
        dropUnder60: Math.round(segment.dropUnder60 * multiplier),
      })),
    [multiplier],
  )

  const adjustedTrend = useMemo(
    () =>
      callTrend.map((day) => ({
        ...day,
        calls: Math.round(day.calls * multiplier),
        dropped30: Math.round(day.dropped30 * multiplier),
        dropped60: Math.round(day.dropped60 * multiplier),
      })),
    [multiplier],
  )

  const adjustedBuckets = useMemo(
    () =>
      durationBuckets.map((bucket) => ({
        ...bucket,
        calls: Math.round(bucket.calls * multiplier),
      })),
    [multiplier],
  )

  const adjustedChannels = useMemo(
    () =>
      channelPerformance.map((channel) => ({
        ...channel,
        answered: Math.round(channel.answered * multiplier),
        missed: Math.round(channel.missed * multiplier),
      })),
    [multiplier],
  )

  const totalCalls = adjustedSegments.reduce((total, item) => total + item.calls, 0)
  const totalDropUnder30 = adjustedSegments.reduce(
    (total, item) => total + item.dropUnder30,
    0,
  )
  const totalDropUnder60 = adjustedSegments.reduce(
    (total, item) => total + item.dropUnder60,
    0,
  )
  const weightedDuration =
    adjustedSegments.reduce(
      (total, item) => total + item.avgDuration * item.calls,
      0,
    ) / totalCalls
  const bestSegment = adjustedSegments.reduce((best, item) =>
    item.avgDuration > best.avgDuration ? item : best,
  )

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box component="main" className="dashboard-shell">
        <Box className="dashboard-hero">
          <Stack spacing={2} className="hero-copy">
            <Chip
              icon={<SignalCellularAltRounded />}
              label={`${rangeLabels[range]} call intelligence`}
              className="hero-chip"
            />
            <Typography variant="h1">
              Phicil-itate Change call analysis dashboard
            </Typography>
            <Typography variant="body1" className="hero-lede">
              Track which color groups are calling, how long they stay on the
              line, and where early drop-offs happen before a conversation can
              take hold.
            </Typography>
          </Stack>

          <Paper className="hero-panel" elevation={0}>
            <Stack
              direction="row"
              sx={{ alignItems: 'center', justifyContent: 'space-between' }}
            >
              <Box>
                <Typography variant="overline">Live queue signal</Typography>
                <Typography variant="h3">82%</Typography>
              </Box>
              <PhoneInTalkRounded className="hero-panel-icon" />
            </Stack>
            <Divider />
            <Stack direction="row" spacing={1} className="signal-bars">
              <Box sx={{ height: '38%' }} />
              <Box sx={{ height: '62%' }} />
              <Box sx={{ height: '84%' }} />
              <Box sx={{ height: '55%' }} />
              <Box sx={{ height: '94%' }} />
              <Box sx={{ height: '70%' }} />
            </Stack>
            <Typography variant="body2">
              Highest intent is coming from Teal and Gold callers, with Indigo
              staying on the line the longest.
            </Typography>
          </Paper>
        </Box>

        <Box className="toolbar">
          <Typography variant="h2">Performance Overview</Typography>
          <ToggleButtonGroup
            exclusive
            color="primary"
            size="small"
            value={range}
            onChange={(_, value: TimeRange | null) => value && setRange(value)}
            aria-label="Select reporting range"
          >
            <ToggleButton value="today">Today</ToggleButton>
            <ToggleButton value="week">Week</ToggleButton>
            <ToggleButton value="month">Month</ToggleButton>
          </ToggleButtonGroup>
        </Box>

        <Box className="metric-grid">
          <MetricCard
            icon={<PhoneInTalkRounded />}
            label="Total calls"
            value={formatCount(totalCalls)}
            note="Inbound calls across all color groups"
          />
          <MetricCard
            icon={<AccessTimeRounded />}
            label="Avg. duration"
            value={`${weightedDuration.toFixed(1)}m`}
            note="Weighted by color call volume"
          />
          <MetricCard
            icon={<CallEndRounded />}
            label="Dropped <30s"
            value={formatCount(totalDropUnder30)}
            note="Calls ending before initial intake"
          />
          <MetricCard
            icon={<TrendingDownRounded />}
            label="Dropped 30-60s"
            value={formatCount(totalDropUnder60)}
            note="Calls ending during early triage"
          />
        </Box>

        <Box className="analytics-grid">
          <ChartPanel
            className="wide"
            icon={<TimelineRounded />}
            title="Call Duration and Drop-Off Trend"
            subtitle="Average minutes are plotted against calls that ended before 30 or 60 seconds."
          >
            <ResponsiveContainer width="100%" height={330}>
              <ComposedChart data={adjustedTrend} margin={{ top: 14, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dde3df" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} />
                <YAxis yAxisId="left" tickLine={false} axisLine={false} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tickLine={false}
                  axisLine={false}
                  unit="m"
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #dce4df',
                    boxShadow: '0 14px 36px rgba(23, 33, 38, 0.12)',
                  }}
                />
                <Legend />
                <Bar
                  yAxisId="left"
                  dataKey="dropped30"
                  name="Dropped <30s"
                  fill="#b84a4a"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  yAxisId="left"
                  dataKey="dropped60"
                  name="Dropped 30-60s"
                  fill="#d2674b"
                  radius={[6, 6, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="avgDuration"
                  name="Avg. duration"
                  stroke="#1c6b7a"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#1c6b7a' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </ChartPanel>

          <ChartPanel
            icon={<PaletteRounded />}
            title="Color Call Mix"
            subtitle="Volume by caller color category."
          >
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={adjustedSegments}
                  dataKey="calls"
                  nameKey="name"
                  innerRadius={68}
                  outerRadius={104}
                  paddingAngle={3}
                >
                  {adjustedSegments.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartPanel>

          <ChartPanel
            icon={<AccessTimeRounded />}
            title="Duration Buckets"
            subtitle="Where calls are ending by time on line."
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={adjustedBuckets} margin={{ top: 12, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dde3df" />
                <XAxis dataKey="bucket" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="calls" name="Calls" radius={[6, 6, 0, 0]}>
                  {adjustedBuckets.map((entry) => (
                    <Cell key={entry.bucket} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartPanel>

          <ChartPanel
            icon={<GroupsRounded />}
            title="Answered vs Missed"
            subtitle="Call handling by source line."
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={adjustedChannels} margin={{ top: 12, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dde3df" />
                <XAxis dataKey="channel" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="answered" name="Answered" stackId="a" fill="#1c7f76" radius={[0, 0, 0, 0]} />
                <Bar dataKey="missed" name="Missed" stackId="a" fill="#bd5571" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartPanel>

          <Paper className="insight-panel" elevation={0}>
            <Stack spacing={2}>
              <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                <Box className="panel-icon">
                  <SignalCellularAltRounded />
                </Box>
                <Box>
                  <Typography variant="h3">Priority Signals</Typography>
                  <Typography variant="body2">
                    Fast reads for the operations team.
                  </Typography>
                </Box>
              </Stack>
              <Divider />
              <InsightRow
                label="Strongest color segment"
                value={bestSegment.name}
                detail={`${bestSegment.avgDuration.toFixed(1)}m average call duration`}
                color={bestSegment.color}
              />
              <InsightRow
                label="Early drop-off risk"
                value={`${Math.round((totalDropUnder30 / totalCalls) * 100)}%`}
                detail="Share of callers leaving before 30 seconds"
                color="#b84a4a"
              />
              <InsightRow
                label="Recovery window"
                value={`${formatCount(totalDropUnder60 - totalDropUnder30)} calls`}
                detail="Likely recoverable between 30 and 60 seconds"
                color="#c7902c"
              />
            </Stack>
          </Paper>
        </Box>
      </Box>
    </ThemeProvider>
  )
}

type MetricCardProps = {
  icon: ReactNode
  label: string
  value: string
  note: string
}

function MetricCard({ icon, label, value, note }: MetricCardProps) {
  return (
    <Paper className="metric-card" elevation={0}>
      <Box className="metric-icon">{icon}</Box>
      <Typography variant="body2">{label}</Typography>
      <Typography variant="h3">{value}</Typography>
      <Typography variant="caption">{note}</Typography>
    </Paper>
  )
}

type ChartPanelProps = {
  children: ReactNode
  className?: string
  icon: ReactNode
  title: string
  subtitle: string
}

function ChartPanel({ children, className, icon, title, subtitle }: ChartPanelProps) {
  return (
    <Paper className={`chart-panel ${className ?? ''}`} elevation={0}>
      <Stack spacing={2}>
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
          <Box className="panel-icon">{icon}</Box>
          <Box>
            <Typography variant="h3">{title}</Typography>
            <Typography variant="body2">{subtitle}</Typography>
          </Box>
        </Stack>
        <Box className="chart-frame">{children}</Box>
      </Stack>
    </Paper>
  )
}

type InsightRowProps = {
  label: string
  value: string
  detail: string
  color: string
}

function InsightRow({ label, value, detail, color }: InsightRowProps) {
  return (
    <Box className="insight-row">
      <Box className="insight-dot" sx={{ backgroundColor: color }} />
      <Box>
        <Typography variant="body2">{label}</Typography>
        <Typography variant="h3">{value}</Typography>
        <Typography variant="caption">{detail}</Typography>
      </Box>
    </Box>
  )
}

export default App

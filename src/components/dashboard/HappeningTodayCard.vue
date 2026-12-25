<template>
  <!-- Quiet-day single-line calm status strip -->
  <div
    v-if="totalCount === 0"
    class="bg-white border border-gray-200 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.04)]"
  >
    <div class="flex items-center gap-2.5 min-w-0">
      <span class="w-2 h-2 rounded-full bg-gray-300 shrink-0" aria-hidden="true"></span>
      <p class="text-xs sm:text-sm text-gray-600 font-medium truncate">Nothing scheduled today</p>
    </div>

    <button
      v-if="nextUpcomingEvent"
      type="button"
      @click="emit('open-event', nextUpcomingEvent)"
      class="group inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-gray-500 hover:text-ic-primary transition-colors cursor-pointer min-w-0 max-w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ic-primary rounded"
    >
      <span class="truncate">
        Next up: <span class="text-gray-800 group-hover:text-ic-primary font-semibold">{{ nextUpcomingEvent.name }}</span>
        <span class="tabular-nums"> · {{ formatShortDate(nextUpcomingEvent.start_date) }}</span>
      </span>
      <span class="text-xs transition-transform group-hover:translate-x-0.5 shrink-0">→</span>
    </button>

    <router-link
      v-else
      to="/calendar"
      class="group inline-flex items-center gap-1 font-mono text-[11px] font-medium text-gray-400 hover:text-ic-primary uppercase tracking-wider transition-colors shrink-0"
    >
      <span>view calendar</span>
      <span class="text-xs transition-transform group-hover:translate-x-0.5">→</span>
    </router-link>
  </div>

  <!-- Active-day unified agenda card -->
  <div
    v-else
    class="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.08)] transition-shadow duration-300"
  >
    <div class="divide-y divide-gray-100">
      <div
        v-for="row in visibleRows"
        :key="row.uid"
        class="px-4 sm:px-5 py-3.5 hover:bg-gray-50/50 transition-colors"
      >
        <!-- Row Type 1: Election -->
        <div
          v-if="row.kind === 'election'"
          class="flex items-start sm:items-center justify-between gap-3"
        >
          <div class="flex items-start gap-3 min-w-0 flex-1">
            <div
              class="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 sm:mt-0"
              :class="row.phase.isOpen
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-gray-50 border-gray-200 text-ic-primary'"
            >
              <Vote class="w-4.5 h-4.5" :stroke-width="1.9" />
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <h4 class="text-sm font-semibold text-gray-900 leading-tight truncate max-w-full">
                  {{ row.item.name }}
                </h4>
                <span
                  class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider shrink-0"
                  :class="row.phase.badgeClass"
                >
                  <span class="w-1.5 h-1.5 rounded-full" :class="row.phase.dotClass"></span>
                  {{ row.phase.label }}
                </span>
              </div>
              <p class="font-mono text-[11px] text-gray-500 mt-1 tabular-nums flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span v-if="row.windowText">{{ row.windowText }}</span>
                <span v-if="row.item.institute_acronym" class="text-gray-400">{{ row.item.institute_acronym }}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            @click="emit('open-voting', row.item)"
            class="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-mono text-[11px] font-medium uppercase tracking-wider transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ic-primary"
            :class="row.phase.isOpen
              ? 'bg-ic-primary text-white hover:bg-primary-800 shadow-[0_1px_2px_rgba(100,13,95,0.25)]'
              : 'bg-gray-50 text-gray-700 border border-gray-200 hover:border-gray-300 hover:bg-gray-100'"
          >
            <span>{{ row.phase.isOpen ? 'Vote Now' : 'Open Voting' }}</span>
            <ArrowUpRight class="w-3.5 h-3.5" :stroke-width="2" />
          </button>
        </div>

        <!-- Row Type 2: Attendance Event -->
        <div
          v-else-if="row.kind === 'event'"
          class="flex items-start justify-between gap-3"
        >
          <div class="flex items-start gap-3 min-w-0 flex-1">
            <div class="w-10 h-10 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center shrink-0 text-ic-primary mt-0.5">
              <CalendarCheck2 class="w-4.5 h-4.5" :stroke-width="1.9" />
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <h4 class="text-sm font-semibold text-gray-900 leading-tight truncate max-w-full">
                  {{ row.item.name }}
                </h4>
                <span
                  class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider shrink-0 tabular-nums"
                  :class="row.phase.badgeClass"
                >
                  <span class="w-1.5 h-1.5 rounded-full" :class="row.phase.dotClass"></span>
                  {{ row.phase.label }}
                </span>
              </div>

              <!-- Checkpoint Schedule Pills -->
              <div v-if="row.checkpoints.length > 0" class="flex flex-wrap items-center gap-1.5 mt-2">
                <span
                  v-for="cp in row.checkpoints"
                  :key="cp.key"
                  class="inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-mono text-[10px] tabular-nums transition-colors"
                  :class="cp.pillClass"
                >
                  <CheckCircle2 v-if="cp.checked" class="w-3 h-3 text-emerald-600 shrink-0" :stroke-width="2.2" />
                  <span class="font-semibold">{{ cp.shortLabel }}</span>
                  <span class="opacity-80">{{ cp.rangeLabel }}</span>
                </span>
              </div>

              <p v-else class="font-mono text-[11px] text-gray-500 mt-1 truncate">
                <span>{{ formatEventDateRange(row.item) }}</span>
                <span v-if="row.item.semester"> · {{ row.item.semester }} Semester</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            @click="emit('open-event', row.item)"
            class="group shrink-0 inline-flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-wider text-ic-primary hover:text-primary-800 transition-colors cursor-pointer pt-1 sm:pt-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ic-primary rounded"
          >
            <span>details</span>
            <span class="text-[10px] transition-transform group-hover:translate-x-0.5">→</span>
          </button>
        </div>

        <!-- Row Type 3: Scheduled Post / Notice -->
        <div
          v-else
          class="flex items-start sm:items-center justify-between gap-3"
        >
          <div class="flex items-start gap-3 min-w-0 flex-1">
            <div class="w-10 h-10 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center shrink-0 text-gray-600 mt-0.5 sm:mt-0">
              <Megaphone class="w-4.5 h-4.5" :stroke-width="1.9" />
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <h4 class="text-sm font-semibold text-gray-900 leading-tight truncate max-w-full">
                  {{ row.headline }}
                </h4>
                <span class="font-mono text-[10px] font-medium text-ic-primary bg-gray-50 border border-gray-200 rounded-full px-2 py-0.5 uppercase tracking-wider shrink-0">
                  #{{ row.categoryLabel }}
                </span>
              </div>
              <p class="font-mono text-[11px] text-gray-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 truncate">
                <span v-if="row.item.event_location_or_time" class="inline-flex items-center gap-1 text-gray-600">
                  <Clock class="w-3 h-3 text-gray-400 shrink-0" :stroke-width="2" />
                  <span>{{ row.item.event_location_or_time }}</span>
                </span>
                <span v-else-if="row.dateSpan" class="tabular-nums">{{ row.dateSpan }}</span>
                <span v-if="row.item.user_name" class="text-gray-400 truncate">{{ row.item.user_name }}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            @click="emit('open-post', row.item)"
            class="group shrink-0 inline-flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-wider text-ic-primary hover:text-primary-800 transition-colors cursor-pointer pt-1 sm:pt-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ic-primary rounded"
          >
            <span>read</span>
            <span class="text-[10px] transition-transform group-hover:translate-x-0.5">→</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Overflow expand / collapse toggle -->
    <div v-if="allRows.length > MAX_VISIBLE" class="border-t border-gray-100 bg-gray-50/50">
      <button
        type="button"
        @click="expanded = !expanded"
        class="w-full px-5 py-2.5 flex items-center justify-center gap-1.5 font-mono text-[11px] font-medium text-gray-500 hover:text-ic-primary uppercase tracking-wider transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ic-primary"
      >
        <span>{{ expanded ? 'Show fewer' : `Show ${hiddenCount} more today` }}</span>
        <ChevronDown
          class="w-3.5 h-3.5 transition-transform duration-200"
          :class="{ 'rotate-180': expanded }"
        />
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  Vote,
  CalendarCheck2,
  Megaphone,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  ChevronDown
} from 'lucide-vue-next'
import { getCategoryMeta } from '@/constants/postCategories'

const MAX_VISIBLE = 4

const props = defineProps({
  elections: {
    type: Array,
    default: () => []
  },
  events: {
    type: Array,
    default: () => []
  },
  posts: {
    type: Array,
    default: () => []
  },
  nextUpcomingEvent: {
    type: Object,
    default: null
  },
  todayDate: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['open-event', 'open-post', 'open-voting'])

const expanded = ref(false)
const now = ref(new Date())
let clockTimer = null

onMounted(() => {
  clockTimer = setInterval(() => {
    now.value = new Date()
  }, 60000)
})

onUnmounted(() => {
  if (clockTimer) {
    clearInterval(clockTimer)
    clockTimer = null
  }
})

const parseTimeToMinutes = (timeStr) => {
  if (!timeStr || typeof timeStr !== 'string') return null
  const parts = timeStr.split(':')
  if (parts.length < 2) return null
  const h = Number(parts[0])
  const m = Number(parts[1])
  if (Number.isNaN(h) || Number.isNaN(m)) return null
  return h * 60 + m
}

const formatClockTime = (timeStr) => {
  const mins = parseTimeToMinutes(timeStr)
  if (mins === null) return ''
  const h24 = Math.floor(mins / 60)
  const m = mins % 60
  const period = h24 >= 12 ? 'PM' : 'AM'
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${String(m).padStart(2, '0')} ${period}`
}

const formatCompactClock = (timeStr) => {
  const mins = parseTimeToMinutes(timeStr)
  if (mins === null) return ''
  const h24 = Math.floor(mins / 60)
  const m = mins % 60
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return m === 0 ? `${h12}` : `${h12}:${String(m).padStart(2, '0')}`
}

const formatShortDate = (isoDate) => {
  if (!isoDate) return ''
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y || !m || !d) return isoDate
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const formatEventDateRange = (event) => {
  if (!event?.start_date) return 'Today'
  const start = formatShortDate(event.start_date)
  const end = event.end_date ? formatShortDate(event.end_date) : start
  return start === end ? start : `${start} – ${end}`
}

const getElectionPhase = (election) => {
  const start = election.start_at ? new Date(election.start_at) : null
  const end = election.end_at ? new Date(election.end_at) : null
  const nowMs = now.value.getTime()

  const withinWindow = start && end && nowMs >= start.getTime() && nowMs <= end.getTime()
  const isOpen = election.status === 'ongoing' || (withinWindow && election.status !== 'completed')

  if (isOpen) {
    return {
      isOpen: true,
      label: 'Polls Open',
      badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      dotClass: 'bg-emerald-500'
    }
  }

  if (end && nowMs > end.getTime()) {
    return {
      isOpen: false,
      label: 'Closed',
      badgeClass: 'border-gray-200 bg-gray-100 text-gray-500',
      dotClass: 'bg-gray-400'
    }
  }

  const openLabel = start
    ? `Opens ${start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`
    : 'Scheduled Today'

  return {
    isOpen: false,
    label: openLabel,
    badgeClass: 'border-purple-200 bg-purple-50 text-ic-primary',
    dotClass: 'bg-ic-primary'
  }
}

const formatElectionWindow = (election) => {
  if (!election.start_at && !election.end_at) return ''
  const start = election.start_at ? new Date(election.start_at) : null
  const end = election.end_at ? new Date(election.end_at) : null
  if (!start || !end || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return ''

  const sameDay =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate()

  if (sameDay) {
    const startTime = start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    const endTime = end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    return `${startTime} – ${endTime}`
  }

  const fmt = { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }
  return `${start.toLocaleString('en-US', fmt)} – ${end.toLocaleString('en-US', fmt)}`
}

const buildEventView = (event) => {
  const s = event.today_setting
  const att = event.student_attendance || {}
  const nowMinutes = now.value.getHours() * 60 + now.value.getMinutes()

  const defs = [
    {
      key: 'morning_in',
      shortLabel: 'AM In',
      enabled: !!s?.has_morning_in,
      start: s?.checkin_start,
      end: s?.checkin_end,
      checked: !!att.morning_check_in
    },
    {
      key: 'morning_out',
      shortLabel: 'AM Out',
      enabled: !!s?.has_morning_out,
      start: s?.checkout_start,
      end: s?.checkout_end,
      checked: !!att.morning_check_out
    },
    {
      key: 'afternoon_in',
      shortLabel: 'PM In',
      enabled: !!s?.has_afternoon_in,
      start: s?.afternoon_checkin_start,
      end: s?.afternoon_checkin_end,
      checked: !!att.afternoon_check_in
    },
    {
      key: 'afternoon_out',
      shortLabel: 'PM Out',
      enabled: !!s?.has_afternoon_out,
      start: s?.afternoon_checkout_start,
      end: s?.afternoon_checkout_end,
      checked: !!att.afternoon_check_out
    }
  ].filter((d) => d.enabled)

  const checkpoints = defs.map((d) => {
    const startM = parseTimeToMinutes(d.start)
    const endM = parseTimeToMinutes(d.end)
    const isOpen = startM !== null && endM !== null && nowMinutes >= startM && nowMinutes <= endM
    const rangeLabel =
      startM !== null && endM !== null
        ? `${formatCompactClock(d.start)}–${formatCompactClock(d.end)}`
        : 'TBA'

    let pillClass = 'border-gray-200 bg-gray-50 text-gray-500'
    if (d.checked) {
      pillClass = 'border-emerald-200 bg-emerald-50 text-emerald-700'
    } else if (isOpen) {
      pillClass = 'border-ic-primary/30 bg-purple-50 text-ic-primary'
    }

    return { ...d, startM, endM, isOpen, rangeLabel, pillClass }
  })

  if (checkpoints.length === 0) {
    return {
      checkpoints: [],
      phase: {
        label: s ? 'Today · No RFID Slots' : 'Today · Schedule TBA',
        badgeClass: 'border-gray-200 bg-gray-50 text-gray-600',
        dotClass: 'bg-ic-primary'
      }
    }
  }

  const openCp = checkpoints.find((c) => c.isOpen)
  if (openCp) {
    return {
      checkpoints,
      phase: {
        label: `${openCp.shortLabel} Open · until ${formatClockTime(openCp.end)}`,
        badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        dotClass: 'bg-emerald-500'
      }
    }
  }

  const nextCp = checkpoints.find((c) => c.startM !== null && c.startM > nowMinutes)
  if (nextCp) {
    return {
      checkpoints,
      phase: {
        label: `Next: ${nextCp.shortLabel} ${formatClockTime(nextCp.start)}`,
        badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
        dotClass: 'bg-amber-500'
      }
    }
  }

  return {
    checkpoints,
    phase: {
      label: 'Sessions Ended',
      badgeClass: 'border-gray-200 bg-gray-100 text-gray-500',
      dotClass: 'bg-gray-400'
    }
  }
}

const firstMeaningfulLine = (text) => {
  if (!text || typeof text !== 'string') return 'Scheduled notice'
  const line = text
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l.length > 0)
  return line ? (line.length > 84 ? `${line.slice(0, 81)}...` : line) : 'Scheduled notice'
}

const allRows = computed(() => {
  const rows = []

  props.elections.forEach((item) => {
    rows.push({
      uid: `election-${item.id}`,
      kind: 'election',
      item,
      phase: getElectionPhase(item),
      windowText: formatElectionWindow(item)
    })
  })

  props.events.forEach((item) => {
    const view = buildEventView(item)
    rows.push({
      uid: `event-${item.id}`,
      kind: 'event',
      item,
      phase: view.phase,
      checkpoints: view.checkpoints
    })
  })

  props.posts.forEach((item) => {
    const meta = getCategoryMeta(item.category)
    const start = item.event_start_date ? formatShortDate(item.event_start_date) : ''
    const end = item.event_end_date ? formatShortDate(item.event_end_date) : ''
    const dateSpan = start && end && start !== end ? `${start} – ${end}` : ''
    rows.push({
      uid: `post-${item.id}`,
      kind: 'post',
      item,
      headline: item.highlight_title?.trim() || firstMeaningfulLine(item.content),
      categoryLabel: meta.label.toLowerCase(),
      dateSpan
    })
  })

  return rows
})

const totalCount = computed(() => allRows.value.length)
const visibleRows = computed(() => (expanded.value ? allRows.value : allRows.value.slice(0, MAX_VISIBLE)))
const hiddenCount = computed(() => Math.max(0, allRows.value.length - MAX_VISIBLE))
</script>

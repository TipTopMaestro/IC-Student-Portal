<template>
  <div class="space-y-6 animate-fade-in-up">
    <!-- Header -->
    <div>
      <h1 class="font-pixel text-2xl sm:text-3xl text-gray-900 lowercase tracking-tight">calendar</h1>
      <p class="text-sm text-gray-500 mt-0.5">View attendance events, elections, and important academic dates</p>
    </div>

    <!-- 01 — monthly schedule -->
    <div class="space-y-3">
      <div class="flex items-center justify-between px-1">
        <span class="font-pixel text-sm text-gray-400 lowercase">01 — monthly schedule</span>
        <button 
          @click="goToToday" 
          class="font-mono text-[11px] font-medium text-ic-primary hover:text-ic-secondary uppercase tracking-wider transition-colors inline-flex items-center gap-1 cursor-pointer"
        >
          <span>today</span>
          <span class="text-xs">↗</span>
        </button>
      </div>

      <!-- Calendar Controls & Grid Card -->
      <div class="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.08)] transition-all duration-300">
        <!-- Month Navigator Bar -->
        <div class="flex items-center justify-between mb-5 pb-4 border-b border-gray-100">
          <div class="flex items-center gap-3">
            <h2 class="font-pixel text-lg sm:text-xl text-gray-900 lowercase tracking-tight">{{ currentMonthYear }}</h2>
          </div>
          <div class="flex items-center gap-1">
            <button 
              @click="previousMonth" 
              class="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all text-gray-600 cursor-pointer"
              title="Previous Month"
              aria-label="Previous Month"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button 
              @click="nextMonth" 
              class="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all text-gray-600 cursor-pointer"
              title="Next Month"
              aria-label="Next Month"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Days of Week Header -->
        <div class="grid grid-cols-7 gap-1.5 sm:gap-2 mb-2">
          <div v-for="day in daysOfWeek" :key="day" class="text-center py-1.5">
            <span class="font-mono text-[10px] sm:text-[11px] font-medium text-gray-400 uppercase tracking-wider">{{ day }}</span>
          </div>
        </div>

        <!-- Loading Skeleton Grid -->
        <div v-if="isLoading" class="grid grid-cols-7 gap-1.5 sm:gap-2">
          <div
            v-for="i in 35"
            :key="i"
            class="min-h-18 sm:min-h-24 p-1.5 sm:p-2 border border-gray-100 rounded-xl animate-pulse bg-gray-50/50 space-y-2"
          >
            <div class="w-5 h-3 bg-gray-200 rounded"></div>
            <div v-if="i % 5 === 2 || i % 7 === 4" class="space-y-1">
              <div class="h-3 bg-gray-200 rounded w-full"></div>
              <div v-if="i % 7 === 4" class="h-3 bg-gray-200 rounded w-3/4"></div>
            </div>
          </div>
        </div>

        <!-- Calendar Days Grid -->
        <div v-else class="grid grid-cols-7 gap-1.5 sm:gap-2">
          <div
            v-for="(day, index) in calendarDays"
            :key="index"
            :class="{
              'bg-gray-50/40 text-gray-300 border-gray-100': !day.isCurrentMonth,
              'bg-purple-50/40 border-ic-primary/50 shadow-[0_0_0_1px_rgba(100,13,95,0.2)]': day.isToday,
              'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50/50': day.isCurrentMonth && !day.isToday
            }"
            class="min-h-18 sm:min-h-24 p-1.5 sm:p-2 border rounded-xl transition-all flex flex-col justify-between"
          >
            <!-- Date Number -->
            <div class="flex items-center justify-between">
              <span
                :class="{
                  'text-gray-300': !day.isCurrentMonth,
                  'font-mono text-[10px] sm:text-[11px] font-bold text-white bg-ic-primary rounded-full px-1.5 py-0.5 leading-none': day.isToday,
                  'font-mono text-xs text-gray-800 font-semibold': day.isCurrentMonth && !day.isToday
                }"
              >
                {{ day.date }}
              </span>
              <span
                v-if="day.events && day.events.length > 0"
                class="w-1.5 h-1.5 rounded-full shrink-0 hidden sm:block"
                :class="day.events.some(item => item.kind === 'election' && item.status === 'ongoing') ? 'bg-emerald-500' : 'bg-ic-secondary'"
              ></span>
            </div>

            <!-- Event & Election Tags in Cell -->
            <div v-if="day.events && day.events.length > 0" class="space-y-1 mt-1">
              <div
                v-for="event in day.events.slice(0, 2)"
                :key="event.uid"
                @click="openEventModal(event)"
                class="font-mono text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-md truncate font-medium border transition-colors cursor-pointer flex items-center gap-1 leading-tight"
                :class="getCalendarPillClass(event)"
                :title="event.kind === 'election' ? `Election: ${event.name}` : event.name"
              >
                <Vote v-if="event.kind === 'election'" class="w-2.5 h-2.5 shrink-0" :stroke-width="2.2" />
                <span class="truncate">{{ event.name }}</span>
              </div>
              <p 
                v-if="day.events.length > 2" 
                class="font-mono text-[9px] text-gray-400 font-medium uppercase tracking-wider pl-0.5"
              >
                +{{ day.events.length - 2 }} more
              </p>
            </div>
            <div v-else class="h-4"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- 02 — event directory -->
    <div class="space-y-3">
      <div class="flex items-center justify-between px-1">
        <span class="font-pixel text-sm text-gray-400 lowercase">02 — event directory</span>
        <span class="font-mono text-[11px] font-medium text-gray-400 uppercase tracking-wider">{{ directoryCountLabel }}</span>
      </div>

      <!-- Events List Skeleton -->
      <div v-if="isLoading" class="space-y-3">
        <div v-for="i in 3" :key="i" class="bg-white border border-gray-200 rounded-2xl p-5 animate-pulse flex items-start gap-4">
          <div class="w-11 h-11 rounded-xl bg-gray-200 shrink-0"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 bg-gray-200 rounded w-1/3"></div>
            <div class="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>

      <!-- Events List Content -->
      <div v-else>
        <!-- Empty State -->
        <div v-if="allEvents.length === 0" class="bg-white border border-gray-200 rounded-2xl py-16 text-center shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)]">
          <svg class="w-10 h-10 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p class="font-pixel text-sm text-gray-400 lowercase">no events found</p>
          <p class="font-mono text-[11px] text-gray-400 mt-1 uppercase tracking-wider">events will be listed once scheduled</p>
        </div>

        <!-- Event Cards Stack -->
        <div v-else class="space-y-3">
          <div 
            v-for="event in allEvents" 
            :key="event.uid"
            @click="openEventModal(event)"
            class="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.08)] transition-all duration-300 cursor-pointer group"
          >
            <div class="flex items-center justify-between gap-4">
              <div class="flex items-center gap-3.5 min-w-0 flex-1">
                <!-- Date Badge Block -->
                <div
                  class="w-11 h-11 rounded-xl flex flex-col items-center justify-center shrink-0 border select-none"
                  :class="event.kind === 'election'
                    ? (event.status === 'ongoing' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-purple-50 border-purple-200 text-ic-primary')
                    : 'bg-gray-50 border-gray-200'"
                >
                  <Vote v-if="event.kind === 'election'" class="w-5 h-5" :stroke-width="1.9" />
                  <template v-else>
                    <span class="font-mono text-[9px] font-semibold text-ic-secondary tracking-wider leading-none uppercase">{{ getEventMonth(event) }}</span>
                    <span class="font-pixel text-base text-gray-900 leading-tight mt-0.5">{{ getEventDay(event) }}</span>
                  </template>
                </div>

                <!-- Event Details -->
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-2 mb-1">
                    <h3 class="text-sm font-semibold text-gray-900 truncate group-hover:text-ic-primary transition-colors leading-tight">{{ event.name }}</h3>
                    <span
                      v-if="event.kind === 'election'"
                      class="inline-flex items-center rounded-full border border-[#640D5F]/15 bg-[#640D5F]/[0.05] px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider text-[#520B4D] shrink-0"
                    >
                      election
                    </span>
                    <span 
                      class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider shrink-0"
                      :class="getStatusBadgeClass(event.status)"
                    >
                      <span class="w-1 h-1 rounded-full" :class="getStatusDotClass(event.status)"></span>
                      {{ getStatusLabel(event) }}
                    </span>
                  </div>
                  <p class="font-mono text-[11px] text-gray-400 uppercase tracking-wider truncate">
                    <template v-if="event.kind === 'election'">
                      <span>{{ formatElectionWindow(event) }}</span>
                      <span v-if="event.instituteAcronym"> · {{ event.instituteAcronym }}</span>
                    </template>
                    <template v-else>
                      <span>{{ formatDateRange(event) }}</span>
                      <span v-if="event.semester"> · {{ event.semester }} Semester</span>
                      <span v-if="event.academicYear"> · AY {{ event.academicYear }}</span>
                    </template>
                  </p>
                </div>
              </div>

              <!-- Action Chevron -->
              <span class="font-mono text-[11px] font-medium uppercase tracking-wider text-gray-400 group-hover:text-ic-primary transition-colors shrink-0 inline-flex items-center gap-1">
                <span class="hidden sm:inline">details</span>
                <span class="text-xs transition-transform group-hover:translate-x-0.5">→</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Event Detail Modal -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div 
          v-if="eventModalOpen && selectedEvent" 
          class="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-[100]"
          @click.self="closeEventModal"
        >
          <div class="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-[0_20px_50px_-12px_rgba(0,0,0,0.2)] border border-gray-200/80 relative animate-modal-pop">
            <!-- Modal Header Banner -->
            <div class="bg-ic-primary p-5 text-white relative">
              <button 
                @click="closeEventModal" 
                class="absolute top-4 right-4 text-white/80 hover:text-white hover:bg-white/10 rounded-full p-1.5 transition-colors focus:outline-none cursor-pointer"
                aria-label="Close"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <div class="flex items-center gap-3.5 pr-8">
                <div class="w-12 h-12 rounded-full bg-white/20 flex flex-col items-center justify-center border border-white/30 shrink-0 font-semibold">
                  <span class="font-mono text-[9px] text-white/90 leading-none uppercase tracking-wider">{{ getEventMonth(selectedEvent) }}</span>
                  <span class="font-pixel text-xl leading-tight mt-0.5">{{ getEventDay(selectedEvent) }}</span>
                </div>
                <div>
                  <h4 class="font-semibold text-base leading-tight">{{ selectedEvent.name }}</h4>
                  <p class="font-mono text-[11px] text-white/80 mt-0.5 uppercase tracking-wider">
                    <template v-if="selectedEvent.kind === 'election'">
                      <span>Election</span>
                      <span v-if="selectedEvent.instituteAcronym"> · {{ selectedEvent.instituteAcronym }}</span>
                    </template>
                    <template v-else>
                      <span v-if="selectedEvent.semester">{{ selectedEvent.semester }} Semester </span>
                      <span v-if="selectedEvent.academicYear">AY {{ selectedEvent.academicYear }}</span>
                    </template>
                  </p>
                </div>
              </div>
            </div>

            <!-- Modal Body Content -->
            <div class="p-6 space-y-4.5">
              <div v-if="selectedEvent.kind === 'election'">
                <h5 class="font-mono text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Voting Details</h5>
                <p class="text-sm text-gray-700 leading-relaxed">
                  {{ selectedEvent.status === 'ongoing'
                    ? 'Polls are currently open. Cast your vote in the IC Elections Management System before the voting window closes.'
                    : selectedEvent.status === 'completed'
                      ? 'This election has concluded. Open the voting portal to review election updates.'
                      : 'This election is scheduled on the voting system. Open the voting portal to check candidates and ballot details.' }}
                </p>
              </div>
              <div v-else>
                <h5 class="font-mono text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Description</h5>
                <p class="text-sm text-gray-700 leading-relaxed">{{ selectedEvent.description || 'No detailed description provided for this academic event.' }}</p>
              </div>

              <div class="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
                <div>
                  <h5 class="font-mono text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Status</h5>
                  <span 
                    class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider"
                    :class="getStatusBadgeClass(selectedEvent.status)"
                  >
                    <span class="w-1 h-1 rounded-full" :class="getStatusDotClass(selectedEvent.status)"></span>
                    {{ getStatusLabel(selectedEvent) }}
                  </span>
                </div>
                <div v-if="selectedEvent.kind === 'election'">
                  <h5 class="font-mono text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Institute</h5>
                  <p class="font-mono text-xs text-gray-800 font-semibold">
                    {{ selectedEvent.instituteName || selectedEvent.instituteAcronym || 'N/A' }}
                  </p>
                </div>
                <div v-else>
                  <h5 class="font-mono text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Academic Year</h5>
                  <p class="font-mono text-xs text-gray-800 font-semibold">
                    {{ selectedEvent.academicYear || 'N/A' }}
                  </p>
                </div>
              </div>

              <div class="border-t border-gray-100 pt-4">
                <span class="font-mono text-[10px] font-semibold text-gray-400 uppercase tracking-wider block mb-1">
                  {{ selectedEvent.kind === 'election' ? 'Voting Window' : 'Event Schedule' }}
                </span>
                <span class="text-xs text-gray-800 font-semibold font-mono">
                  {{ selectedEvent.kind === 'election' ? formatElectionWindow(selectedEvent) : formatDateRange(selectedEvent) }}
                </span>
              </div>
            </div>

            <!-- Modal Action Button -->
            <div class="px-6 pb-6 pt-2 flex flex-col gap-2">
              <button
                v-if="selectedEvent.kind === 'election'"
                @click="openVotingPortal"
                class="w-full py-2.5 inline-flex items-center justify-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider rounded-xl transition-colors focus:outline-none cursor-pointer"
                :class="selectedEvent.status === 'ongoing'
                  ? 'bg-ic-primary hover:bg-primary-800 text-white shadow-[0_1px_2px_rgba(100,13,95,0.25)]'
                  : 'bg-purple-50 hover:bg-purple-100 border border-purple-200 text-ic-primary'"
              >
                <span>{{ selectedEvent.status === 'ongoing' ? 'Vote Now' : 'Open Voting Portal' }}</span>
                <ArrowUpRight class="w-3.5 h-3.5" :stroke-width="2" />
              </button>
              <button 
                @click="closeEventModal" 
                class="w-full py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 font-mono text-[11px] font-medium uppercase tracking-wider rounded-xl transition-colors focus:outline-none cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Vote, ArrowUpRight } from 'lucide-vue-next'
import { listInstituteEvents } from '@/services/eventService'
import { getCalendarElections } from '@/services/dashboardService'

const router = useRouter()
const currentDate = ref(new Date())
const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const isLoading = ref(false)
const allEvents = ref([])

// Modal state
const eventModalOpen = ref(false)
const selectedEvent = ref(null)

const currentMonthYear = computed(() => {
  return currentDate.value.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
})

const directoryCountLabel = computed(() => {
  const electionCount = allEvents.value.filter(i => i.kind === 'election').length
  const eventCount = allEvents.value.length - electionCount
  if (electionCount === 0) return `${eventCount} total events`
  if (eventCount === 0) return `${electionCount} ${electionCount === 1 ? 'election' : 'elections'}`
  return `${electionCount} ${electionCount === 1 ? 'election' : 'elections'} · ${eventCount} ${eventCount === 1 ? 'event' : 'events'}`
})

const parseCalendarDate = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') return null
  const dateOnlyMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (dateOnlyMatch) {
    return new Date(Number(dateOnlyMatch[1]), Number(dateOnlyMatch[2]) - 1, Number(dateOnlyMatch[3]))
  }
  const parsed = new Date(dateStr)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const getElectionStatus = (election) => {
  if (election.status === 'completed' || election.status === 'ongoing') {
    return election.status
  }
  const now = new Date()
  const start = parseCalendarDate(election.start_at)
  const end = parseCalendarDate(election.end_at)
  if (end && now > end) return 'completed'
  if (start && end && now >= start && now <= end) return 'ongoing'
  return election.status || 'upcoming'
}

const loadEvents = async () => {
  isLoading.value = true
  try {
    const [eventsRes, electionsRes] = await Promise.allSettled([
      listInstituteEvents({ per_page: 100 }),
      getCalendarElections()
    ])

    const items = []

    if (eventsRes.status === 'fulfilled' && eventsRes.value.success) {
      const responseData = eventsRes.value.data.data || eventsRes.value.data
      const rawEvents = responseData.data || responseData
      const eventList = Array.isArray(rawEvents) ? rawEvents : []
      const now = new Date()

      eventList.forEach(e => {
        const start = parseCalendarDate(e.start_date)
        const end = parseCalendarDate(e.end_date)
        let status = 'upcoming'
        if (end && now > end) status = 'completed'
        else if (start && now >= start) status = 'ongoing'

        items.push({
          uid: `event-${e.id}`,
          kind: 'event',
          id: e.id,
          name: e.attendance_event?.event_name || e.event_name || 'Unnamed Event',
          description: e.attendance_event?.description || '',
          startDate: e.start_date,
          endDate: e.end_date,
          semester: e.semester || null,
          academicYear: e.academic_year || null,
          status
        })
      })
    }

    if (electionsRes.status === 'fulfilled' && electionsRes.value.success) {
      const rawElections = electionsRes.value.data.elections || []
      rawElections.forEach(el => {
        items.push({
          uid: `election-${el.id}`,
          kind: 'election',
          id: el.id,
          name: el.name || 'Election',
          description: '',
          startDate: el.start_at,
          endDate: el.end_at,
          instituteName: el.institute_name || '',
          instituteAcronym: el.institute_acronym || '',
          status: getElectionStatus(el)
        })
      })
    }

    // Prioritize ongoing elections, then chronological order by start date
    items.sort((a, b) => {
      const aLive = a.kind === 'election' && a.status === 'ongoing' ? 0 : 1
      const bLive = b.kind === 'election' && b.status === 'ongoing' ? 0 : 1
      if (aLive !== bLive) return aLive - bLive
      const aMs = parseCalendarDate(a.startDate)?.getTime() ?? 0
      const bMs = parseCalendarDate(b.startDate)?.getTime() ?? 0
      return bMs - aMs
    })

    allEvents.value = items
  } catch (err) {
    console.error('Failed to load calendar items:', err)
  }
  isLoading.value = false
}

// Build calendar days for the current month
const calendarDays = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()

  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const prevLastDay = new Date(year, month, 0)

  const firstDayWeek = firstDay.getDay()
  const lastDate = lastDay.getDate()
  const prevLastDate = prevLastDay.getDate()

  const days = []
  const today = new Date()

  // Previous month filler days
  for (let i = firstDayWeek - 1; i >= 0; i--) {
    days.push({ date: prevLastDate - i, isCurrentMonth: false, isToday: false, events: [] })
  }

  // Current month days
  for (let i = 1; i <= lastDate; i++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`
    const d = new Date(year, month, i)

    // Find events & elections that span this day
    const dayEvents = allEvents.value.filter(e => {
      const start = parseCalendarDate(e.startDate)
      const end = parseCalendarDate(e.endDate)
      if (!start) return false
      const s = new Date(start.getFullYear(), start.getMonth(), start.getDate())
      const en = end ? new Date(end.getFullYear(), end.getMonth(), end.getDate()) : s
      return d >= s && d <= en
    })

    days.push({
      date: i,
      isCurrentMonth: true,
      isToday: today.getDate() === i && today.getMonth() === month && today.getFullYear() === year,
      events: dayEvents,
      fullDate: dateStr
    })
  }

  // Fill remaining to complete grid
  const remainingDays = (days.length <= 35 ? 35 : 42) - days.length
  for (let i = 1; i <= remainingDays; i++) {
    days.push({ date: i, isCurrentMonth: false, isToday: false, events: [] })
  }

  return days
})

const previousMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() - 1, 1)
}

const nextMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 1)
}

const goToToday = () => {
  currentDate.value = new Date()
}

const getEventMonth = (event) => {
  const d = parseCalendarDate(event?.startDate)
  if (!d) return '--'
  return d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
}

const getEventDay = (event) => {
  const d = parseCalendarDate(event?.startDate)
  if (!d) return '--'
  return String(d.getDate()).padStart(2, '0')
}

const formatDateRange = (event) => {
  const startDate = parseCalendarDate(event?.startDate)
  if (!startDate) return 'No date specified'
  const opts = { month: 'short', day: 'numeric', year: 'numeric' }
  const start = startDate.toLocaleDateString('en-US', opts)
  const endDate = parseCalendarDate(event?.endDate)
  if (!endDate || event.endDate === event.startDate) return start
  const end = endDate.toLocaleDateString('en-US', opts)
  return start === end ? start : `${start} – ${end}`
}

const formatElectionWindow = (election) => {
  const start = parseCalendarDate(election?.startDate)
  const end = parseCalendarDate(election?.endDate)
  if (!start) return 'Schedule TBA'
  const fmt = { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }
  if (!end) return start.toLocaleString('en-US', fmt)
  const sameDay =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate()
  if (sameDay) {
    const dayStr = start.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    const startTime = start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    const endTime = end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    return `${dayStr} · ${startTime} – ${endTime}`
  }
  return `${start.toLocaleString('en-US', fmt)} – ${end.toLocaleString('en-US', fmt)}`
}

const getStatusLabel = (item) => {
  if (item?.kind === 'election' && item.status === 'ongoing') return 'Polls Open'
  return item?.status || 'upcoming'
}

const getCalendarPillClass = (item) => {
  if (item.kind === 'election') {
    if (item.status === 'ongoing') {
      return 'border-emerald-700/20 bg-emerald-600/[0.08] text-emerald-800 hover:bg-emerald-600/[0.15]'
    }
    if (item.status === 'completed') {
      return 'border-gray-200 bg-gray-100 text-gray-500 hover:bg-gray-200/70'
    }
    return 'border-[#640D5F]/20 bg-[#640D5F]/[0.08] text-[#520B4D] hover:bg-[#640D5F]/[0.14]'
  }
  return 'border-[#640D5F]/15 bg-[#640D5F]/[0.06] text-[#520B4D] hover:bg-[#640D5F]/[0.12]'
}

// Custom editorial status badges (no generic AI colors)
const getStatusBadgeClass = (status) => {
  const classes = {
    ongoing: 'border-emerald-700/20 bg-emerald-600/[0.06] text-emerald-800',
    upcoming: 'border-[#640D5F]/20 bg-[#640D5F]/[0.06] text-[#520B4D]',
    completed: 'border-gray-200 bg-gray-50 text-gray-500'
  }
  return classes[status] || 'border-gray-200 bg-gray-50 text-gray-600'
}

const getStatusDotClass = (status) => {
  const classes = {
    ongoing: 'bg-emerald-600 animate-pulse',
    upcoming: 'bg-ic-primary',
    completed: 'bg-gray-400'
  }
  return classes[status] || 'bg-gray-400'
}

// Modal handlers
const openEventModal = (event) => {
  selectedEvent.value = event
  eventModalOpen.value = true
}

const closeEventModal = () => {
  eventModalOpen.value = false
  selectedEvent.value = null
}

const openVotingPortal = () => {
  const resolved = router.resolve({ name: 'sso-redirect', query: { sys: 'voting' } })
  window.open(resolved.href, '_blank', 'noopener,noreferrer')
}

onMounted(() => {
  loadEvents()
})
</script>

import api from './api'
import { normalizePostMedia } from './postService'

const HAPPENING_TODAY_ENDPOINT = '/api/v1/summaries/happening-today/'
const CALENDAR_ELECTIONS_ENDPOINT = '/api/v1/summaries/calendar-elections/'

/**
 * Fetch the unified "Happening Today" dashboard payload.
 * Returns elections, attendance events, scheduled posts, and next upcoming event.
 *
 * @param {Object} [params={}] - Optional query params (e.g. { date: 'YYYY-MM-DD' })
 * @returns {Promise<{success: boolean, data?: Object, error?: string}>}
 */
export const getHappeningToday = async (params = {}) => {
  try {
    const response = await api.get(HAPPENING_TODAY_ENDPOINT, {
      params,
      cache: true,
      cacheTTL: 30000 // 30 seconds TTL so dashboard stays responsive & fresh
    })

    const raw = response.data?.data || response.data || {}
    const posts = Array.isArray(raw.posts) ? raw.posts.map((p) => normalizePostMedia({ ...p })) : []

    return {
      success: true,
      data: {
        date: raw.date || '',
        timezone: raw.timezone || 'Asia/Manila',
        elections: Array.isArray(raw.elections) ? raw.elections : [],
        events: Array.isArray(raw.events) ? raw.events : [],
        posts,
        next_upcoming_event: raw.next_upcoming_event || null
      }
    }
  } catch (error) {
    console.warn('Could not load happening-today summary:', error)
    return {
      success: false,
      error: error.response?.data?.message || 'Unable to load today’s schedule.'
    }
  }
}

/**
 * Fetch student-safe election schedules for the calendar view.
 * Returns { timezone, elections } without vote counts or turnout data.
 *
 * @returns {Promise<{success: boolean, data?: Object, error?: string}>}
 */
export const getCalendarElections = async () => {
  try {
    const response = await api.get(CALENDAR_ELECTIONS_ENDPOINT, {
      cache: true,
      cacheTTL: 60000 // 1 minute TTL
    })

    const raw = response.data?.data || response.data || {}
    return {
      success: true,
      data: {
        timezone: raw.timezone || 'Asia/Manila',
        elections: Array.isArray(raw.elections) ? raw.elections : []
      }
    }
  } catch (error) {
    console.warn('Could not load calendar elections:', error)
    return {
      success: false,
      error: error.response?.data?.message || 'Unable to load election schedule.'
    }
  }
}

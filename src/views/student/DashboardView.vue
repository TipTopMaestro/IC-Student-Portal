<template>
  <div class="space-y-6 max-w-5xl mx-auto px-1 animate-fade-in-up">
    <!-- Header Greeting & Low-profile Stats Summary -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div class="min-w-0">
        <span class="font-pixel text-xs sm:text-sm text-ic-primary lowercase tracking-wide block mb-1">dashboard</span>
        <h1 class="text-2xl md:text-3xl font-semibold text-gray-900 tracking-tight break-words">{{ greeting }}, {{ firstName }}</h1>
        <p class="font-mono text-[11px] uppercase tracking-wider text-gray-400 mt-0.5">{{ currentDate }}</p>
      </div>

      <!-- Quick Metrics Header (Pills style - Responsive wrap on mobile, row on tablet/desktop) -->
      <div v-if="isLoading" class="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 py-1 w-full md:w-auto">
        <div v-for="i in 3" :key="i" class="h-6.5 sm:h-7 w-24 sm:w-28 bg-gray-200 rounded-full animate-pulse shrink-0"></div>
      </div>
      <div v-else class="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 py-1 w-full md:w-auto">
        <div class="bg-white/80 border border-gray-200 hover:border-gray-300 px-2.5 sm:px-3 py-1 rounded-full flex items-center gap-1.5 shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
          <span class="font-mono text-[10px] sm:text-[11px] font-medium text-gray-600 uppercase tracking-wider whitespace-nowrap">{{ attendanceRate }}% Attendance</span>
        </div>
        <div v-if="unpaidFees > 0" class="bg-white/80 border border-gray-200 hover:border-gray-300 px-2.5 sm:px-3 py-1 rounded-full flex items-center gap-1.5 shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all">
          <span class="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0"></span>
          <span class="font-mono text-[10px] sm:text-[11px] font-medium text-gray-600 uppercase tracking-wider whitespace-nowrap">{{ unpaidFees }} Unpaid {{ unpaidFees === 1 ? 'Item' : 'Items' }}</span>
        </div>
        <div class="bg-white/80 border border-gray-200 hover:border-gray-300 px-2.5 sm:px-3 py-1 rounded-full flex items-center gap-1.5 shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all">
          <span class="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
          <span class="font-mono text-[10px] sm:text-[11px] font-medium text-gray-600 uppercase tracking-wider whitespace-nowrap">₱{{ totalUnpaidAmount.toLocaleString() }} Balance</span>
        </div>
      </div>
    </div>

    <!-- Loading Skeleton (Matches the actual structure) -->
    <div v-if="isLoading" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">
        <!-- Happening Today Skeleton -->
        <div class="space-y-3">
          <div class="flex justify-between items-center px-1">
            <div class="h-4 bg-gray-200 rounded w-36 animate-pulse"></div>
            <div class="h-3 bg-gray-200 rounded w-16 animate-pulse"></div>
          </div>
          <div class="bg-white border border-gray-200 rounded-2xl overflow-hidden divide-y divide-gray-100">
            <div v-for="i in 2" :key="'today-skel-'+i" class="px-5 py-3.5 flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-gray-100 animate-pulse shrink-0"></div>
              <div class="flex-1 space-y-2 min-w-0">
                <div class="h-3.5 bg-gray-200 rounded w-2/5 animate-pulse"></div>
                <div class="h-2.5 bg-gray-200 rounded w-3/5 animate-pulse"></div>
              </div>
              <div class="h-7 bg-gray-100 rounded-xl w-20 animate-pulse shrink-0"></div>
            </div>
          </div>
        </div>

        <!-- Upcoming Events Skeleton -->
        <div class="space-y-3">
          <div class="flex justify-between items-center px-1">
            <div class="h-4 bg-gray-200 rounded w-36 animate-pulse"></div>
            <div class="h-3 bg-gray-200 rounded w-20 animate-pulse"></div>
          </div>
          <div class="bg-white border border-gray-200 rounded-2xl overflow-hidden divide-y divide-gray-100">
            <div v-for="i in 3" :key="i" class="px-5 py-3.5 flex items-center gap-3">
              <div class="w-11 h-11 rounded-xl bg-gray-100 animate-pulse shrink-0"></div>
              <div class="flex-1 space-y-2 min-w-0">
                <div class="h-3.5 bg-gray-200 rounded w-1/3 animate-pulse"></div>
                <div class="h-2.5 bg-gray-200 rounded w-1/2 animate-pulse"></div>
              </div>
              <div class="h-3 bg-gray-200 rounded w-16 animate-pulse shrink-0"></div>
            </div>
          </div>
        </div>

        <!-- Mobile & Tablet Stats Skeleton -->
        <div class="block lg:hidden">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div v-for="i in 2" :key="i" class="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
              <div class="h-3.5 bg-gray-200 rounded w-1/3 animate-pulse"></div>
              <div class="h-6 bg-gray-200 rounded w-1/4 animate-pulse"></div>
              <div class="h-2.5 bg-gray-200 rounded w-full animate-pulse"></div>
            </div>
          </div>
        </div>

        <!-- Feed Post Skeleton -->
        <div class="space-y-4">
          <div class="flex justify-between items-center px-1">
            <div class="h-4 bg-gray-200 rounded w-1/3 animate-pulse"></div>
            <div class="h-3 bg-gray-200 rounded w-16 animate-pulse"></div>
          </div>
          <div v-for="i in 2" :key="i" class="bg-white border border-gray-200 rounded-xl p-4.5 space-y-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-gray-200 animate-pulse"></div>
              <div class="flex-1 space-y-2">
                <div class="h-3 bg-gray-200 rounded w-24 animate-pulse"></div>
                <div class="h-2.5 bg-gray-200 rounded w-16 animate-pulse"></div>
              </div>
            </div>
            <div class="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
            <div class="h-4 bg-gray-200 rounded w-5/6 animate-pulse"></div>
            <div class="h-60 bg-gray-100 rounded-lg animate-pulse"></div>
          </div>
        </div>
      </div>

      <!-- Desktop Sidebar Skeleton -->
      <div class="hidden lg:block">
        <div class="space-y-5">
          <div class="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-full bg-gray-200 animate-pulse"></div>
              <div class="space-y-2">
                <div class="h-3 bg-gray-200 rounded w-28 animate-pulse"></div>
                <div class="h-2.5 bg-gray-200 rounded w-20 animate-pulse"></div>
              </div>
            </div>
          </div>
          <div v-for="i in 2" :key="i" class="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
            <div class="h-3 bg-gray-200 rounded w-1/3 animate-pulse"></div>
            <div class="h-8 bg-gray-200 rounded w-1/2 animate-pulse"></div>
            <div class="border-t border-gray-100 pt-3 space-y-2">
              <div class="h-8 bg-gray-100 rounded w-full animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Area -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Left Column: Feed + Events Card (2 cols) -->
      <div class="lg:col-span-2 space-y-5">
        
        <!-- Happening Today Section -->
        <div class="space-y-3">
          <div class="flex items-center justify-between px-1">
            <span class="font-pixel text-sm text-gray-900 lowercase">01 — happening today</span>
            <span
              v-if="happeningTodayCount > 0"
              class="font-mono text-[11px] font-medium text-ic-primary uppercase tracking-wider tabular-nums"
            >
              {{ happeningTodayCount }} today
            </span>
          </div>

          <HappeningTodayCard
            :elections="todayData.elections"
            :events="todayData.events"
            :posts="todayData.posts"
            :next-upcoming-event="todayData.next_upcoming_event"
            :today-date="todayData.date"
            @open-event="openTodayEventModal"
            @open-post="openTodayPostModal"
            @open-voting="handleOpenVoting"
          />
        </div>

        <!-- Upcoming Events Section -->
        <div class="space-y-3">
          <div class="flex items-center justify-between px-1">
            <span class="font-pixel text-sm text-gray-400 lowercase">02 — upcoming events</span>
            <router-link 
              to="/calendar" 
              class="font-mono text-[11px] font-medium text-gray-400 hover:text-ic-primary uppercase tracking-wider transition-colors inline-flex items-center gap-1"
            >
              <span>view calendar</span>
              <span class="text-xs">→</span>
            </router-link>
          </div>
          
          <!-- Events Card -->
          <div class="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.08)] transition-all duration-300">
            <div v-if="upcomingEventsList.length === 0" class="py-12 text-center">
              <svg class="w-10 h-10 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p class="font-pixel text-sm text-gray-400 lowercase">no upcoming events scheduled</p>
            </div>
            
            <div v-else class="divide-y divide-gray-100">
              <!-- Event Item -->
              <div 
                v-for="event in upcomingEventsList" 
                :key="event.id"
                class="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-gray-50/50 transition-colors"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <!-- Date Badge Block -->
                  <div class="w-11 h-11 rounded-xl bg-gray-50 flex flex-col items-center justify-center shrink-0 border border-gray-200 select-none">
                    <span class="font-mono text-[9px] font-semibold text-ic-secondary tracking-wider leading-none uppercase">{{ event.month }}</span>
                    <span class="font-pixel text-base text-gray-900 leading-tight mt-0.5">{{ event.day }}</span>
                  </div>
                  <div class="min-w-0">
                    <h4 class="text-sm font-semibold text-gray-900 truncate leading-tight">{{ event.name }}</h4>
                    <p class="font-mono text-[11px] text-gray-400 mt-1 truncate">
                      <span v-if="event.academicYear">{{ event.academicYear }}</span>
                      <span v-if="event.academicYear && event.semester"> · </span>
                      <span v-if="event.semester">{{ event.semester }}</span>
                    </p>
                  </div>
                </div>
                <button 
                  @click="openEventModal(event)"
                  class="group font-mono text-[11px] font-medium uppercase tracking-wider text-ic-primary hover:text-ic-secondary transition-colors shrink-0 focus:outline-none cursor-pointer inline-flex items-center gap-1"
                >
                  <span>details</span>
                  <span class="text-[10px] transition-transform group-hover:translate-x-0.5">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Mobile & Tablet Only Components: Outstanding Balance & Attendance Widgets -->
        <div class="block lg:hidden">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- Outstanding Balance Mobile Card -->
            <div class="bg-white border border-gray-200 rounded-2xl p-5 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.08)] transition-all duration-300 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <h3 class="font-mono text-[10px] font-medium text-gray-400 uppercase tracking-wider">Outstanding Balance</h3>
                  <router-link to="/fees" class="font-mono text-[11px] font-medium uppercase tracking-wider text-ic-primary hover:underline">View all ↗</router-link>
                </div>
                <p class="font-pixel text-2xl text-gray-900 mt-0.5">₱{{ totalUnpaidAmount.toLocaleString() }}</p>
              </div>
              
              <div v-if="pendingFeesList.length > 0" class="space-y-3 pt-3.5 mt-3 border-t border-gray-100">
                <div v-for="fee in pendingFeesList" :key="fee.id" class="flex items-center justify-between gap-3">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    <div class="w-7.5 h-7.5 rounded-full bg-pink-50 flex items-center justify-center text-ic-primary border border-pink-100 shrink-0">
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    <div class="min-w-0 flex-1">
                      <p class="text-xs font-semibold text-gray-900 truncate leading-tight">{{ fee.name }}</p>
                      <p class="font-mono text-[10px] text-gray-400 mt-0.5 leading-none uppercase">{{ fee.isFine ? 'Attendance Fine' : 'Unpaid Fee' }}</p>
                    </div>
                  </div>
                  <span class="font-mono text-xs font-semibold text-gray-900 shrink-0">₱{{ fee.amount.toLocaleString() }}</span>
                </div>
              </div>
              <p v-else class="font-mono text-[11px] text-gray-400 italic pt-2">No pending items found</p>
            </div>

            <!-- Attendance Stats Mobile Card -->
            <div class="bg-white border border-gray-200 rounded-2xl p-5 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.08)] transition-all duration-300 flex flex-col justify-between">
              <div class="flex items-center justify-between mb-4">
                <h3 class="font-mono text-[10px] font-medium text-gray-400 uppercase tracking-wider">Attendance Status</h3>
                <router-link to="/attendance" class="font-mono text-[11px] font-medium uppercase tracking-wider text-ic-primary hover:underline">View details ↗</router-link>
              </div>
              
              <div class="flex items-center gap-4.5">
                <!-- Ring Gauge -->
                <div class="relative w-16 h-16 shrink-0">
                  <svg class="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <path 
                      class="text-gray-100" 
                      stroke="currentColor" 
                      stroke-width="3" 
                      fill="none" 
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path 
                      class="text-ic-primary transition-all duration-1000" 
                      stroke="currentColor" 
                      stroke-width="3" 
                      stroke-linecap="round" 
                      fill="none" 
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      :stroke-dasharray="`${attendanceRate}, 100`"
                    />
                  </svg>
                  <div class="absolute inset-0 flex items-center justify-center">
                    <span class="font-pixel text-xs font-semibold text-gray-900">{{ attendanceRate }}%</span>
                  </div>
                </div>

                <!-- Metrics -->
                <div class="flex-1 space-y-1.5 min-w-0">
                  <div class="flex items-center justify-between text-xs">
                    <span class="text-gray-500">Attended Sessions</span>
                    <span class="font-mono font-semibold text-gray-900">{{ attendedEvents }} / {{ totalEvents }}</span>
                  </div>
                  <div class="pt-1.5 border-t border-gray-100 flex items-center gap-1.5">
                    <span 
                      class="w-1.5 h-1.5 rounded-full" 
                      :class="attendanceRate >= 80 ? 'bg-emerald-500' : 'bg-amber-500'"
                    ></span>
                    <span class="font-mono text-[10px] font-medium uppercase tracking-wider text-gray-400 truncate">
                      {{ attendanceRate >= 80 ? 'Good Standing' : 'Needs Review' }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Posts Feed -->
        <div class="space-y-3">
          <div class="flex items-center justify-between px-1">
            <span class="font-pixel text-sm text-gray-400 lowercase">03 — recent posts</span>
            <router-link
              to="/posts"
              class="font-mono text-[11px] font-medium uppercase tracking-wider text-gray-400 hover:text-ic-primary transition-colors inline-flex items-center gap-1"
            >
              <span>all posts</span>
              <span class="text-xs">→</span>
            </router-link>
          </div>

          <div class="space-y-4" v-if="postsLoading">
            <div v-for="i in 2" :key="i" class="bg-white border border-gray-200 rounded-2xl p-5 space-y-4 animate-pulse shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)]">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-gray-200"></div>
                <div class="flex-1 space-y-2">
                  <div class="h-3 bg-gray-200 rounded w-24"></div>
                  <div class="h-2.5 bg-gray-200 rounded w-16"></div>
                </div>
              </div>
              <div class="h-20 bg-gray-50 rounded-xl"></div>
            </div>
          </div>

          <div v-else-if="recentPosts.length > 0" class="space-y-4">
            <PostFeedItem
              v-for="post in recentPosts"
              :key="post.id"
              :post="post"
              :show-actions="false"
            />

            <!-- More Link -->
            <div class="pt-2 text-center">
              <router-link
                to="/posts"
                class="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-gray-400 hover:text-ic-primary transition-colors duration-200 select-none"
              >
                <span>view more posts</span>
                <span class="text-sm">↗</span>
              </router-link>
            </div>
          </div>

          <div v-else class="bg-white border border-gray-200 rounded-2xl py-12 px-5 text-center shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)]">
            <svg class="w-12 h-12 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 4a2 2 0 00-2-2m-2 3h.01M5.071 8.243a2 2 0 00-2.828 2.828m0 0l6.364 6.364m-6.364-6.364L12 7.636l1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <p class="font-pixel text-sm text-gray-400 lowercase">no posts published yet</p>
          </div>
        </div>

      </div>

      <!-- Right Column: Sidebar (1 col - Sticky suggestions block - Desktop Only) -->
      <div class="hidden lg:block">
        <div class="sticky top-20 space-y-5">
          <!-- Profile Card -->
          <div class="bg-white border border-gray-200 rounded-2xl p-4 flex items-center justify-between shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.08)] transition-all duration-300">
            <div class="flex items-center gap-3 min-w-0 flex-1 mr-3">
              <div class="w-11 h-11 rounded-full overflow-hidden border border-gray-200 ring-2 ring-gray-50 bg-gray-50 shrink-0">
                <img 
                  v-if="userAvatar && !imageLoadFailed" 
                  :src="userAvatar" 
                  alt="Profile" 
                  @error="handleAvatarError"
                  class="w-full h-full object-cover" 
                />
                <div v-else class="w-full h-full bg-ic-primary flex items-center justify-center text-white font-semibold text-sm">
                  {{ userInitials }}
                </div>
              </div>
              <div class="min-w-0 flex-1">
                <p class="text-sm font-semibold text-gray-900 truncate" :title="studentFullName">{{ studentFullName }}</p>
                <p class="font-mono text-[11px] text-gray-400 truncate mt-0.5">{{ studentIdNumber || authStore.user?.username }}</p>
              </div>
            </div>
            <router-link to="/profile" class="font-mono text-[11px] font-medium uppercase tracking-wider text-ic-primary hover:text-ic-secondary transition-colors shrink-0 whitespace-nowrap">Profile ↗</router-link>
          </div>

          <!-- Suggested Block: Outstanding Balance -->
          <div class="bg-white border border-gray-200 rounded-2xl p-5 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.08)] transition-all duration-300">
            <div class="flex items-center justify-between mb-3.5">
              <div>
                <h3 class="font-mono text-[10px] font-medium text-gray-400 uppercase tracking-wider">Outstanding Balance</h3>
                <p class="font-pixel text-2xl text-gray-900 mt-1">₱{{ totalUnpaidAmount.toLocaleString() }}</p>
              </div>
              <router-link to="/fees" class="font-mono text-[11px] font-medium uppercase tracking-wider text-ic-primary hover:underline">View all ↗</router-link>
            </div>

            <!-- Pending Fees List (Mimics Suggestions items) -->
            <div v-if="pendingFeesList.length > 0" class="space-y-3 pt-3.5 border-t border-gray-100">
              <div v-for="fee in pendingFeesList" :key="fee.id" class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-7.5 h-7.5 rounded-full bg-pink-50 flex items-center justify-center text-ic-primary border border-pink-100 shrink-0">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <div class="min-w-0">
                    <p class="text-xs font-semibold text-gray-900 truncate leading-tight">{{ fee.name }}</p>
                    <p class="font-mono text-[10px] text-gray-400 mt-0.5 leading-none uppercase">{{ fee.isFine ? 'Attendance Fine' : 'Unpaid Fee' }}</p>
                  </div>
                </div>
                <span class="font-mono text-xs font-semibold text-gray-900 shrink-0">₱{{ fee.amount.toLocaleString() }}</span>
              </div>
            </div>
            <p v-else class="font-mono text-[11px] text-gray-400 italic py-2">No pending items found</p>
          </div>

          <!-- Suggested Block: Attendance Stats (Modern Circular Ring Layout) -->
          <div class="bg-white border border-gray-200 rounded-2xl p-5 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.08)] transition-all duration-300">
            <h3 class="font-mono text-[10px] font-medium text-gray-400 uppercase tracking-wider mb-4">Attendance Status</h3>
            
            <div class="flex items-center gap-4.5">
              <!-- Ring Gauge -->
              <div class="relative w-16 h-16 shrink-0">
                <svg class="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <!-- Background Circle -->
                  <path 
                    class="text-gray-100" 
                    stroke="currentColor" 
                    stroke-width="3" 
                    fill="none" 
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <!-- Foreground Circle -->
                  <path 
                    class="text-ic-primary transition-all duration-1000" 
                    stroke="currentColor" 
                    stroke-width="3" 
                    stroke-linecap="round" 
                    fill="none" 
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    :stroke-dasharray="`${attendanceRate}, 100`"
                  />
                </svg>
                <!-- Centered Percentage -->
                <div class="absolute inset-0 flex items-center justify-center">
                  <span class="font-pixel text-xs font-semibold text-gray-900">{{ attendanceRate }}%</span>
                </div>
              </div>

              <!-- Metrics -->
              <div class="flex-1 space-y-1.5 min-w-0">
                <div class="flex items-center justify-between text-xs">
                  <span class="text-gray-500">Attended Sessions</span>
                  <span class="font-mono font-semibold text-gray-900">{{ attendedEvents }} / {{ totalEvents }}</span>
                </div>
                <div class="pt-1.5 border-t border-gray-100 flex items-center gap-1.5">
                  <span 
                    class="w-1.5 h-1.5 rounded-full" 
                    :class="attendanceRate >= 80 ? 'bg-emerald-500' : 'bg-amber-500'"
                  ></span>
                  <span class="font-mono text-[10px] font-medium uppercase tracking-wider text-gray-400">
                    {{ attendanceRate >= 80 ? 'Good Standing' : 'Needs Review' }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer Copyright links mimicking bryl minimal -->
          <div class="px-1 text-[10px] text-gray-400 leading-relaxed font-mono">
            <div class="flex flex-wrap gap-x-1.5 gap-y-0.5 select-none uppercase tracking-wider">
              <router-link to="/about" class="hover:text-gray-600 transition-colors">About</router-link>
              <span>·</span>
              <router-link to="/about#support" class="hover:text-gray-600 transition-colors">Help</router-link>
              <span>·</span>
              <a href="https://dnsc.edu.ph" target="_blank" rel="noopener noreferrer" class="hover:text-gray-600 transition-colors">DNSC IC</a>
              <span>·</span>
              <button @click="openLegalModal('terms')" class="hover:text-gray-600 transition-colors cursor-pointer text-left uppercase">Terms</button>
              <span>·</span>
              <button @click="openLegalModal('privacy')" class="hover:text-gray-600 transition-colors cursor-pointer text-left uppercase">Privacy</button>
            </div>
            <p class="mt-2 text-gray-400 uppercase tracking-wider text-[10px]">© 2026 IC STUDENT PORTAL</p>
          </div>

        </div>
      </div>
    </div>

    <!-- Terms / Privacy Modal -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div 
          v-if="activeModalType" 
          class="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-[200]"
          @click="closeLegalModal"
        >
          <div 
            @click.stop
            class="bg-white w-full max-w-lg rounded-2xl overflow-hidden shadow-[0_20px_50px_-12px_rgba(0,0,0,0.2)] border border-gray-200/80 relative animate-modal-pop max-h-[80vh] flex flex-col"
          >
            <!-- Header -->
            <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 class="font-mono text-xs font-semibold text-gray-900 uppercase tracking-wider">
                {{ activeModalType === 'terms' ? 'Terms of Service' : 'Privacy Policy' }}
              </h3>
              <button @click="closeLegalModal" class="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <!-- Content -->
            <div class="p-6 overflow-y-auto text-xs text-gray-600 space-y-4 leading-relaxed flex-1">
              <template v-if="activeModalType === 'terms'">
                <p class="font-semibold text-gray-900">Welcome to the IC Student Portal (ICSP).</p>
                <p>By accessing or using this system, you agree to comply with and be bound by the DNSC Student Handbook rules and the following terms:</p>
                
                <div class="space-y-2">
                  <p class="font-bold text-gray-800">1. Account Responsibility</p>
                  <p>Students and administrators are responsible for maintaining the confidentiality of their session tokens and login credentials. Any activity logged under your account is deemed your responsibility.</p>
                </div>

                <div class="space-y-2">
                  <p class="font-bold text-gray-800">2. Portal Usage & Conduct</p>
                  <p>The portal is dedicated to academic management, RFID attendance check-ins, fee clearance logs, and institutional announcements. Unauthorized attempts to bypass API auth, scrape student records, or inject malicious payloads will result in immediate suspension and disciplinary action by the Institute of Computing.</p>
                </div>

                <div class="space-y-2">
                  <p class="font-bold text-gray-800">3. System Integration (SSO)</p>
                  <p>This portal connects with other official DNSC Campus Systems. Session transfer tokens are issued temporarily and expire automatically. Bypassing token exchanges or attempting to access unauthorized destination domains is strictly prohibited.</p>
                </div>
              </template>

              <template v-if="activeModalType === 'privacy'">
                <p class="font-semibold text-gray-900">Data Privacy Compliance (RA 10173)</p>
                <p>In compliance with the <strong>Republic Act No. 10173</strong> (Data Privacy Act of 2012 of the Philippines), the Institute of Computing at DNSC is committed to protecting your personal information.</p>
                
                <div class="space-y-2">
                  <p class="font-bold text-gray-800">1. Information We Collect</p>
                  <p>We process standard institutional credentials including student name, ID number, DNSC Google Workspace email, RFID scanner logs (attendance times), and academic fee status.</p>
                </div>

                <div class="space-y-2">
                  <p class="font-bold text-gray-800">2. Purpose of Processing</p>
                  <p>Your data is processed solely for academic identification, class check-ins, tracking local organization obligations, publishing posts, and facilitating authentication across integrated campus services.</p>
                </div>

                <div class="space-y-2">
                  <p class="font-bold text-gray-800">3. Security Measures</p>
                  <p>All token requests and API responses are encrypted using HTTPS and verified via JSON Web Tokens (JWT). Access is strictly restricted based on role permissions (Student or Administrator).</p>
                </div>
              </template>
            </div>
            
            <!-- Footer -->
            <div class="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button 
                @click="closeLegalModal" 
                class="px-4 py-2 bg-ic-primary hover:bg-ic-secondary text-white font-mono text-[11px] font-medium uppercase tracking-wider rounded-xl transition-all duration-200 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Event Detail Dialog Modal (Solid header) -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div 
          v-if="eventModalOpen" 
          class="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-[100]"
          @click.self="closeEventModal"
        >
          <div class="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-[0_20px_50px_-12px_rgba(0,0,0,0.2)] border border-gray-200/80 relative animate-modal-pop">
            <!-- Modal Header Banner (Solid Brand Color, no gradient) -->
            <div class="bg-ic-primary p-5 text-white relative">
              <button 
                @click="closeEventModal" 
                class="absolute top-4 right-4 text-white/80 hover:text-white hover:bg-white/10 rounded-full p-1.5 transition-colors focus:outline-none cursor-pointer"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <div class="flex items-center gap-3.5 pr-8">
                <div class="w-12 h-12 rounded-full bg-white/20 flex flex-col items-center justify-center border border-white/30 shrink-0 font-semibold">
                  <span class="font-mono text-[9px] text-white/90 leading-none uppercase tracking-wider">{{ selectedEvent.month }}</span>
                  <span class="font-pixel text-xl leading-tight mt-0.5">{{ selectedEvent.day }}</span>
                </div>
                <div>
                  <h4 class="font-semibold text-base leading-tight">{{ selectedEvent.name }}</h4>
                  <p class="font-mono text-[11px] text-white/80 mt-0.5 uppercase tracking-wider">{{ selectedEvent.semester }} {{ selectedEvent.academicYear }}</p>
                </div>
              </div>
            </div>

            <!-- Modal Body Content -->
            <div class="p-6 space-y-4.5">
              <div>
                <h5 class="font-mono text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Description</h5>
                <p class="text-sm text-gray-700 leading-relaxed">{{ selectedEvent.description }}</p>
              </div>

              <div class="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
                <div>
                  <h5 class="font-mono text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Academic Info</h5>
                  <p class="text-sm text-gray-800 font-semibold flex items-center gap-1.5">
                    <svg class="w-3.5 h-3.5 text-ic-secondary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    <span>{{ selectedEvent.semester }}</span>
                  </p>
                </div>
                <div>
                  <h5 class="font-mono text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Academic Year</h5>
                  <p class="text-sm text-gray-800 font-semibold flex items-center gap-1.5">
                    <svg class="w-3.5 h-3.5 text-ic-primary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{{ selectedEvent.academicYear }}</span>
                  </p>
                </div>
              </div>

              <div v-if="selectedEvent.dateRange" class="border-t border-gray-100 pt-4">
                <span class="font-mono text-[10px] font-semibold text-gray-400 uppercase tracking-wider block mb-1">Event Schedule</span>
                <span class="text-xs text-gray-700 font-semibold font-mono tabular-nums">{{ selectedEvent.dateRange }}</span>
              </div>

              <!-- Today's RFID Checkpoint Schedule (when opened from Happening Today) -->
              <div v-if="selectedEventCheckpoints.length > 0" class="border-t border-gray-100 pt-4">
                <span class="font-mono text-[10px] font-semibold text-gray-400 uppercase tracking-wider block mb-2">Today's Checkpoints</span>
                <div class="grid grid-cols-2 gap-2">
                  <div
                    v-for="cp in selectedEventCheckpoints"
                    :key="cp.key"
                    class="rounded-xl border px-3 py-2"
                    :class="cp.checked ? 'border-emerald-200 bg-emerald-50/70' : 'border-gray-200 bg-gray-50/70'"
                  >
                    <p class="font-mono text-[10px] font-semibold uppercase tracking-wider" :class="cp.checked ? 'text-emerald-700' : 'text-gray-600'">
                      {{ cp.label }}
                    </p>
                    <p class="font-mono text-[11px] text-gray-700 tabular-nums mt-0.5">{{ cp.range }}</p>
                    <p v-if="cp.checked" class="font-mono text-[10px] text-emerald-700 tabular-nums mt-0.5">
                      Checked {{ cp.checkedTime }}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Modal Action Button -->
            <div class="px-6 pb-6 pt-2">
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
    <!-- Inline Post Reader Modal (for posts opened from Happening Today) -->
    <PostModal
      v-if="selectedPost"
      :is-open="postModalOpen"
      :post="selectedPost"
      :is-liked="!!postLikedMap[selectedPost.id]"
      :local-reaction-count="postReactionCounts[selectedPost.id] ?? selectedPost.reaction_counts?.total ?? 0"
      @close="closeTodayPostModal"
      @toggle-reaction="handleTogglePostReaction"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getStudentFees } from '@/services/feeService'
import { listInstituteEvents, listAttendanceRecords } from '@/services/eventService'
import { listPosts, extractPosts, reactToPost, removeReaction } from '@/services/postService'
import { getHappeningToday } from '@/services/dashboardService'
import PostFeedItem from '@/components/posts/PostFeedItem.vue'
import PostModal from '@/components/posts/PostModal.vue'
import HappeningTodayCard from '@/components/dashboard/HappeningTodayCard.vue'

const router = useRouter()
const authStore = useAuthStore()

// Computed student profile details
const studentFullName = computed(() => {
  const s = authStore.user?.student
  if (s) {
    return `${s.s_fname || ''} ${s.s_mname ? s.s_mname.charAt(0) + '. ' : ''}${s.s_lname || ''}`.trim()
  }
  return authStore.user?.full_name || authStore.user?.firstName || 'Student Account'
})

const studentIdNumber = computed(() => authStore.user?.student?.s_id_number || '')

const imageLoadFailed = ref(false)

const userAvatar = computed(() => {
  const avatar = authStore.user?.user_avatar || 
                 authStore.user?.profile_url || 
                 authStore.user?.profile || 
                 authStore.user?.student?.s_image || 
                 '/default_profile.png'

  if (!avatar) return '/default_profile.png'
  if (avatar.startsWith('http') || avatar.startsWith('data:') || avatar.startsWith('/')) {
    return avatar
  }
  return `/${avatar}`
})

const handleAvatarError = (e) => {
  if (e.target && !e.target.src.endsWith('/default_profile.png')) {
    e.target.src = '/default_profile.png'
  } else {
    imageLoadFailed.value = true
  }
}

const userInitials = computed(() => {
  const user = authStore.user
  if (!user) return 'U'
  if (user.student?.s_fname && user.student?.s_lname) {
    return `${user.student.s_fname.charAt(0)}${user.student.s_lname.charAt(0)}`.toUpperCase()
  }
  const name = studentFullName.value || 'Student'
  return name.split(' ').filter(p => p.length > 0).slice(0, 2).map(p => p.charAt(0)).join('').toUpperCase()
})

const firstName = computed(() => authStore.user?.student?.s_fname || authStore.user?.first_name || authStore.user?.firstName || 'Student')

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
})

const currentDate = computed(() => {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
})

const isLoading = ref(true)
const attendanceRate = ref(0)
const unpaidFees = ref(0)
const upcomingEventsCount = ref(0)
const totalFines = ref(0)
const totalEvents = ref(0)
const attendedEvents = ref(0)
const totalUnpaidAmount = ref(0)
const pendingFeesList = ref([])
const upcomingEventsList = ref([])
const postsLoading = ref(true)
const recentPosts = ref([])

// Happening Today state
const todayData = ref({
  date: '',
  timezone: 'Asia/Manila',
  elections: [],
  events: [],
  posts: [],
  next_upcoming_event: null
})

const happeningTodayCount = computed(() => {
  return (
    todayData.value.elections.length +
    todayData.value.events.length +
    todayData.value.posts.length
  )
})

// Inline Post Modal state for Happening Today scheduled posts
const postModalOpen = ref(false)
const selectedPost = ref(null)
const postLikedMap = ref({})
const postReactionCounts = ref({})

const openTodayPostModal = (post) => {
  selectedPost.value = post
  if (postReactionCounts.value[post.id] === undefined) {
    postReactionCounts.value[post.id] = post.reaction_counts?.total ?? 0
  }
  postModalOpen.value = true
}

const closeTodayPostModal = () => {
  postModalOpen.value = false
}

const handleTogglePostReaction = async (postId) => {
  const currentlyLiked = !!postLikedMap.value[postId]
  const currentCount = postReactionCounts.value[postId] ?? 0
  postLikedMap.value = { ...postLikedMap.value, [postId]: !currentlyLiked }
  postReactionCounts.value = {
    ...postReactionCounts.value,
    [postId]: currentlyLiked ? Math.max(0, currentCount - 1) : currentCount + 1
  }

  const res = currentlyLiked ? await removeReaction(postId) : await reactToPost(postId, 'heart')
  if (!res.success) {
    postLikedMap.value = { ...postLikedMap.value, [postId]: currentlyLiked }
    postReactionCounts.value = { ...postReactionCounts.value, [postId]: currentCount }
  }
}

const handleOpenVoting = () => {
  const resolved = router.resolve({ name: 'sso-redirect', query: { sys: 'voting' } })
  window.open(resolved.href, '_blank', 'noopener,noreferrer')
}

// Interactive Event Modal State
const eventModalOpen = ref(false)
const selectedEvent = ref({})

const formatTimeLabel = (timeStr) => {
  if (!timeStr || typeof timeStr !== 'string') return ''
  const [hStr, mStr] = timeStr.split(':')
  const h = Number(hStr)
  const m = Number(mStr)
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr
  const period = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${period}`
}

const selectedEventCheckpoints = computed(() => {
  const s = selectedEvent.value?.todaySetting
  if (!s) return []
  const att = selectedEvent.value?.studentAttendance || {}
  const list = [
    {
      key: 'morning_in',
      label: 'Morning In',
      enabled: !!s.has_morning_in,
      start: s.checkin_start,
      end: s.checkin_end,
      checkedAt: att.morning_check_in
    },
    {
      key: 'morning_out',
      label: 'Morning Out',
      enabled: !!s.has_morning_out,
      start: s.checkout_start,
      end: s.checkout_end,
      checkedAt: att.morning_check_out
    },
    {
      key: 'afternoon_in',
      label: 'Afternoon In',
      enabled: !!s.has_afternoon_in,
      start: s.afternoon_checkin_start,
      end: s.afternoon_checkin_end,
      checkedAt: att.afternoon_check_in
    },
    {
      key: 'afternoon_out',
      label: 'Afternoon Out',
      enabled: !!s.has_afternoon_out,
      start: s.afternoon_checkout_start,
      end: s.afternoon_checkout_end,
      checkedAt: att.afternoon_check_out
    }
  ]
  return list
    .filter((item) => item.enabled)
    .map((item) => ({
      key: item.key,
      label: item.label,
      range: item.start && item.end ? `${formatTimeLabel(item.start)} – ${formatTimeLabel(item.end)}` : 'Schedule TBA',
      checked: !!item.checkedAt,
      checkedTime: item.checkedAt ? formatTimeLabel(item.checkedAt) : ''
    }))
})

const openEventModal = (event) => {
  selectedEvent.value = event
  eventModalOpen.value = true
}

const openTodayEventModal = (rawEvent) => {
  const mapped = mapEventData(rawEvent)
  mapped.todaySetting = rawEvent.today_setting || null
  mapped.studentAttendance = rawEvent.student_attendance || null
  openEventModal(mapped)
}

const closeEventModal = () => {
  eventModalOpen.value = false
}

const activeModalType = ref(null)
const openLegalModal = (type) => {
  activeModalType.value = type
}
const closeLegalModal = () => {
  activeModalType.value = null
}

const loadFeeStats = async () => {
  const studentId = authStore.user?.student?.id
  if (!studentId) return
  try {
    const result = await getStudentFees(studentId, { perPage: 100 })
    if (result.success) {
      const allFees = result.data
      const pending = allFees.filter(f => f.status !== 'paid')
      unpaidFees.value = pending.length
      totalUnpaidAmount.value = pending.reduce((sum, f) => sum + (parseFloat(f.balance) || 0), 0)
      
      // Calculate Attendance Fines directly from fees that are linked to attendance events
      totalFines.value = pending.reduce((sum, f) => {
        const categoryName = (f.category_name || '').toLowerCase()
        const isAttendanceFine = f.institute_attendance_event || 
                               f.institute_attendance_event_id ||
                               categoryName.includes('fine') ||
                               categoryName.includes('absent') ||
                               categoryName.includes('tardy') ||
                               categoryName.includes('attendance')
        
        if (isAttendanceFine) {
          return sum + (parseFloat(f.balance) || 0)
        }
        return sum
      }, 0)

      pendingFeesList.value = pending.slice(0, 3).map(f => {
        const categoryName = (f.category_name || '').toLowerCase()
        const isAttendanceFine = f.institute_attendance_event || 
                               f.institute_attendance_event_id ||
                               categoryName.includes('fine') ||
                               categoryName.includes('absent') ||
                               categoryName.includes('tardy') ||
                               categoryName.includes('attendance')
        return {
          id: f.id,
          name: f.category_name,
          amount: parseFloat(f.balance) || 0,
          isFine: isAttendanceFine
        }
      })
    }
  } catch (e) {
    console.warn('Could not load fee stats:', e)
  }
}

const getLocalDateISO = () => {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const parseLocalDate = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') return null
  const isoMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]))
  }
  const d = new Date(dateStr)
  return Number.isNaN(d.getTime()) ? null : d
}

const mapEventData = (e) => {
  const name = e.attendance_event?.event_name || e.event_name || e.name || 'Unnamed Event'
  const desc = e.attendance_event?.description || e.description || 'No description provided.'
  const startDate = parseLocalDate(e.start_date)
  const endDate = parseLocalDate(e.end_date)
  
  const formatOptions = { year: 'numeric', month: 'short', day: 'numeric' }
  const startStr = startDate ? startDate.toLocaleDateString('en-US', formatOptions) : ''
  const endStr = endDate ? endDate.toLocaleDateString('en-US', formatOptions) : ''
  const dateRange = startStr === endStr ? startStr : `${startStr} – ${endStr}`

  return {
    id: e.id,
    name,
    description: desc,
    dateRange,
    day: startDate ? String(startDate.getDate()).padStart(2, '0') : '--',
    month: startDate ? startDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase() : '--',
    semester: e.semester ? `${e.semester} Semester` : '',
    academicYear: e.academic_year ? `AY ${e.academic_year}` : ''
  }
}

const loadHappeningToday = async () => {
  const result = await getHappeningToday()
  if (result.success) {
    todayData.value = result.data
  }
}

const loadEvents = async () => {
  try {
    const result = await listInstituteEvents({ per_page: 20 })
    if (result.success) {
      const responseData = result.data.data || result.data
      const items = responseData.data || responseData
      const eventList = Array.isArray(items) ? items : []

      const todayStr = todayData.value.date || getLocalDateISO()
      // Strictly future non-cancelled events (events spanning today live in Happening Today)
      const upcoming = eventList
        .filter(e => {
          if (e.event_status === 'cancelled') return false
          const startStr = typeof e.start_date === 'string' ? e.start_date.slice(0, 10) : ''
          return startStr && startStr > todayStr
        })
        .sort((a, b) => String(a.start_date).localeCompare(String(b.start_date)))

      upcomingEventsCount.value = upcoming.length
      upcomingEventsList.value = upcoming.slice(0, 5).map(mapEventData)
    }
  } catch (e) {
    console.warn('Could not load events:', e)
    upcomingEventsList.value = []
    upcomingEventsCount.value = 0
  }
}

const loadAttendanceStats = async () => {
  const studentId = authStore.user?.student?.id
  if (!studentId) return
  try {
    const result = await listAttendanceRecords({ per_page: 200 })
    if (result.success) {
      const responseData = result.data.data || result.data
      const items = responseData.data || responseData
      const records = Array.isArray(items) ? items : []

      const myRecords = records.filter(r => r.student?.id === studentId)

      totalEvents.value = myRecords.length * 4
      attendedEvents.value = myRecords.reduce((sum, r) => {
        let count = 0
        if (r.morning_check_in) count++
        if (r.morning_check_out) count++
        if (r.afternoon_check_in) count++
        if (r.afternoon_check_out) count++
        return sum + count
      }, 0)
      attendanceRate.value = totalEvents.value > 0
        ? Math.round((attendedEvents.value / totalEvents.value) * 100)
        : 0
    }
  } catch (e) {
    console.warn('Could not load attendance stats:', e)
  }
}

const loadRecentPosts = async () => {
  postsLoading.value = true
  try {
    const result = await listPosts({ per_page: 5 })
    if (result.success) {
      const allPosts = extractPosts(result)
      recentPosts.value = allPosts.slice(0, 3)
    }
  } catch (e) {
    console.warn('Could not load recent posts:', e)
  } finally {
    postsLoading.value = false
  }
}

const loadDashboard = async () => {
  isLoading.value = true
  await Promise.allSettled([
    loadFeeStats(),
    loadAttendanceStats(),
    loadRecentPosts(),
    loadHappeningToday().then(() => loadEvents())
  ])
  isLoading.value = false
}

onMounted(() => {
  loadDashboard()
})

const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
</script>

<style scoped>
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

/* Animations for modal popup */
@keyframes modalPop {
  0% { transform: scale(0.9) translateY(20px); opacity: 0; }
  100% { transform: scale(1) translateY(0); opacity: 1; }
}

.animate-modal-pop {
  animation: modalPop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>

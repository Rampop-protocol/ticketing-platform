'use client'

import { useEventCount, useEvent } from './useTicketingPlatform'
import { useMemo, useState, useEffect } from 'react'

// Hook to fetch all events
export function useEvents() {
  const { count, isLoading: countLoading } = useEventCount()
  const [events, setEvents] = useState<any[]>([])
  const [isLoadingEvents, setIsLoadingEvents] = useState(false)

  useEffect(() => {
    if (!count || countLoading) {
      setEvents([])
      return
    }

    setIsLoadingEvents(true)
    // Fetch events sequentially to avoid hook rule violations
    const fetchEvents = async () => {
      const fetchedEvents: any[] = []
      for (let i = 1; i <= count; i++) {
        try {
          // We'll need to use a different approach - maybe use readContract directly
          // For now, return empty and let components fetch individually
        } catch (error) {
          console.error(`Error fetching event ${i}:`, error)
        }
      }
      setEvents(fetchedEvents)
      setIsLoadingEvents(false)
    }

    fetchEvents()
  }, [count, countLoading])

  return {
    events,
    isLoading: countLoading || isLoadingEvents,
    count,
  }
}


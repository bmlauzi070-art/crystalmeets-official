import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { demoMeets } from '@/data/demoMeets';
import { sanityClient } from '@/sanityClient';

const AppContext = createContext(null);

const initialFilters = { category: 'ALL', recent: false, savedOnly: false, familyFriendly: false, weekend: false, featuredOnly: false };

const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };

// The Saturday-to-Sunday window that is "this weekend" (today only, if it's already Sat/Sun).
const weekendRange = (today) => {
  const start = new Date(today);
  const day = start.getDay();
  if (day !== 6 && day !== 0) start.setDate(start.getDate() + (6 - day));
  const end = new Date(start);
  end.setDate(end.getDate() + (day === 0 ? 1 : 2));
  return [start.getTime(), end.getTime()];
};

const normalizeMeet = (meet, index) => ({
  ...meet,
  meet_id: meet.meet_id || meet.id || meet.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `meet-${index}`,
});

const SANITY_MEETS_QUERY = /* groq */ `
  *[_type == "meet"] | order(date asc) {
    "meet_id": _id,
    name,
    description,
    date,
    location_name,
    address,
    lat,
    lon,
    category,
    fuel_type,
    price,
    featured,
    family_friendly,
    organiser,
    "image": image.asset->url
  }
`;

export function AppProvider({ children }) {
  const [meets, setMeets] = useState(demoMeets);
  const [loading, setLoading] = useState(true);
  const [selectedMeetId, setSelectedMeetId] = useState(demoMeets[0].meet_id);
  const [hoveredMeetId, setHoveredMeetId] = useState(null);
  const [simpleView, setSimpleView] = useState(() => localStorage.getItem('cm_simple_view') === '1');
  const [filters, setFilters] = useState(initialFilters);
  const [savedIds, setSavedIds] = useState(() => { try { return JSON.parse(localStorage.getItem('cm_saved') || '[]'); } catch { return []; } });

  const fetchMeets = useCallback(async () => {
    const base = (process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001').replace(/\/$/, '');
    try {
      // The old Emergent preview endpoint no longer exists in production.
      // Use a configured live API when one is supplied; otherwise read Sanity.
      if (base && !base.includes('emergentagent.com') && base !== 'http://localhost:8001') {
        try {
          const response = await fetch(`${base}/api/meets`);
          if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data) && data.length) {
              const normalized = data.map(normalizeMeet);
              setMeets(normalized);
              setSelectedMeetId(normalized[0].meet_id);
              return;
            }
          }
        } catch (apiError) {
          console.info('Live API unavailable; loading published Sanity meets.', apiError.message);
        }
      }

      const data = await sanityClient.fetch(SANITY_MEETS_QUERY);
      if (Array.isArray(data) && data.length) {
        const normalized = data.map(normalizeMeet);
        setMeets(normalized);
        setSelectedMeetId(normalized[0].meet_id);
      }
    } catch (error) {
      // Keep a usable site if Sanity is temporarily unavailable.
      console.info('Using the included demo meet catalogue.', error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMeets(); }, [fetchMeets]);
  useEffect(() => { localStorage.setItem('cm_simple_view', simpleView ? '1' : '0'); }, [simpleView]);
  useEffect(() => { try { localStorage.setItem('cm_saved', JSON.stringify(savedIds)); } catch { /* storage unavailable */ } }, [savedIds]);
  const toggleSaved = useCallback(id => setSavedIds(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]), []);

  const visibleMeets = useMemo(() => {
    const today = startOfToday();
    const weekAhead = new Date(today);
    weekAhead.setDate(weekAhead.getDate() + 7);
    const [weekendStart, weekendEnd] = weekendRange(today);

    return meets.filter(meet => {
      const rawCategory = (meet.category || '').toLowerCase();
      const categoryMatch = filters.category === 'ALL' || rawCategory.includes(filters.category.toLowerCase().replace(' & ', '')) || rawCategory.includes(filters.category.toLowerCase());
      const when = new Date(meet.date).getTime();
      const weekendMatch = !filters.weekend || (when >= weekendStart && when < weekendEnd);
      const recentMatch = !filters.recent || (when >= today.getTime() && when < weekAhead.getTime());
      return categoryMatch && weekendMatch && recentMatch && (!filters.savedOnly || savedIds.includes(meet.meet_id)) && (!filters.familyFriendly || meet.family_friendly) && (!filters.featuredOnly || meet.featured);
    });
  }, [meets, filters, savedIds]);
  const featured = useMemo(() => visibleMeets.filter(meet => meet.featured), [visibleMeets]);
  const value = { meets: visibleMeets, allMeets: meets, featured, loading, selectedMeetId, setSelectedMeetId, hoveredMeetId, setHoveredMeetId, simpleView, setSimpleView, savedIds, toggleSaved, filters, setFilters, clearFilters: () => setFilters(initialFilters), refetch: fetchMeets };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside an AppProvider');
  return context;
}
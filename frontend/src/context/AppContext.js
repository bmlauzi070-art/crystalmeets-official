import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { demoMeets } from '@/data/demoMeets';
import { sanityClient } from '@/sanityClient';

const AppContext = createContext(null);

const initialFilters = { category: 'ALL', familyFriendly: false, weekend: false, featuredOnly: false };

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

  const visibleMeets = useMemo(() => meets.filter(meet => {
    const rawCategory = (meet.category || '').toLowerCase();
    const categoryMatch = filters.category === 'ALL' || rawCategory.includes(filters.category.toLowerCase().replace(' & ', '')) || rawCategory.includes(filters.category.toLowerCase());
    const date = new Date(meet.date);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    return categoryMatch && (!filters.familyFriendly || meet.family_friendly) && (!filters.featuredOnly || meet.featured) && (!filters.weekend || isWeekend);
  }), [meets, filters]);
  const featured = useMemo(() => visibleMeets.filter(meet => meet.featured), [visibleMeets]);
  const value = { meets: visibleMeets, allMeets: meets, featured, loading, selectedMeetId, setSelectedMeetId, hoveredMeetId, setHoveredMeetId, simpleView, setSimpleView, filters, setFilters, clearFilters: () => setFilters(initialFilters), refetch: fetchMeets };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside an AppProvider');
  return context;
}

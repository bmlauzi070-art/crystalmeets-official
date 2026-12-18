// frontend/src/components/EventSchedule.js
import React, { useEffect, useState } from 'react';
import { sanityClient } from '../sanityClient';

// Finds this meet's itinerary: either an `itinerary` field on the meet itself, or on a
// meetEvent document that references the meet (any reference field name works).
const ITINERARY_QUERY = `coalesce(
  *[_id == $id][0].itinerary,
  *[_type == "meetEvent" && references($id)][0].itinerary
)`;

export default function EventSchedule({ meetId }) {
  const [timeline, setTimeline] = useState([]);

  useEffect(() => {
    let cancelled = false;
    setTimeline([]);
    if (!meetId) return undefined;
    sanityClient.fetch(ITINERARY_QUERY, { id: meetId })
      .then(data => { if (!cancelled && Array.isArray(data)) setTimeline(data); })
      .catch(error => console.error('Error loading itinerary from Sanity:', error));
    return () => { cancelled = true; };
  }, [meetId]);

  // Nothing to show for this meet: render nothing rather than a placeholder.
  if (timeline.length === 0) return null;

  return (
    <div style={{ padding: '20px 0', maxWidth: '500px' }}>
      <h3 style={{ color: 'var(--text)', fontSize: '1.4rem', marginBottom: '20px', letterSpacing: '0.5px' }}>
        Event Itinerary
      </h3>
      <div style={{ borderLeft: '2px solid #ff5722', paddingLeft: '20px', marginLeft: '10px' }}>
        {timeline.map((item, index) => (
          <div key={item.itemId || index} style={{ position: 'relative', marginBottom: '25px' }}>
            <div style={{
              position: 'absolute',
              left: '-26px',
              top: '4px',
              width: '10px',
              height: '10px',
              backgroundColor: '#ff5722',
              borderRadius: '50%',
              border: '3px solid var(--page)'
            }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ color: '#ff5722', fontWeight: 'bold', fontSize: '0.9rem' }}>{item.time}</span>
              <span style={{ color: 'var(--text)', fontSize: '1.05rem' }}>{item.activity}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
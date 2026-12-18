import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import MeetMap from '@/components/MeetMap';
import EventSchedule from '../components/EventSchedule';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';

const date = v => new Intl.DateTimeFormat('en-IE', { weekday: 'short', day: '2-digit', month: 'short' }).format(new Date(v));
const time = v => new Intl.DateTimeFormat('en-IE', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(v));
const Fact = ({ label, value }) => <div className="fact"><small>{label}</small><strong>{value}</strong></div>;

export default function MeetDetail() {
  const { id } = useParams(); 
  const { meets, setSelectedMeetId, savedIds, toggleSaved } = useApp(); 
  const { theme, toggleTheme } = useTheme(); 
  const meet = meets.find(item => item.meet_id === id) || meets[0];
  const [shareNote, setShareNote] = useState('');

  useEffect(() => { 
    if (meet) setSelectedMeetId(meet.meet_id); 
  }, [meet, setSelectedMeetId]); 

  if (!meet) return null;

  const saved = savedIds.includes(meet.meet_id);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: meet.name, text: `${meet.name} · ${meet.location_name}`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareNote('LINK COPIED');
      setTimeout(() => setShareNote(''), 2000);
    } catch (error) {
      if (error && error.name !== 'AbortError') window.prompt('Copy this link', url);
    }
  };

  return (
    <main className="detail-page">
      <header className="detail-header">
        <Link to="/">← BACK</Link>
        <div>
          <button className={saved ? 'active-action' : ''} onClick={() => toggleSaved(meet.meet_id)}>{saved ? '♥ SAVED' : '♡ SAVE'}</button>
          <button onClick={share}>{shareNote || '⌯ SHARE'}</button>
          <button onClick={toggleTheme}>{theme === 'dark' ? '☼' : '◐'}</button>
        </div>
      </header>

      <section className="detail-hero" style={{ backgroundImage: `linear-gradient(0deg,var(--page) 0%,rgba(0,0,0,.06) 75%),url(${meet.image})` }}>
        <div>
          <p className="tags">
            <span>{meet.category}</span>
            {meet.featured && <b>FEATURED</b>}
          </p>
          <h1>{meet.name}</h1>
        </div>
      </section>

      <section className="detail-content">
        <div>
          <p className="eyebrow">ABOUT THE MEET</p>
          <p className="description">{meet.description}</p>
          
          {/* Itinerary for this meet, from Sanity (renders nothing if none is set) */}
          <EventSchedule meetId={meet.meet_id} />

          <div className="fact-grid"><Fact label="DATE" value={date(meet.date)} /><Fact label="TIME" value={time(meet.date)} /><Fact label="LOCATION" value={meet.location_name} /><Fact label="ENTRY" value={meet.price} /><Fact label="ORGANISER" value={meet.organiser} /></div>
          <p className="eyebrow address-label">ADDRESS</p>
          <p>{meet.address}</p>
          <div className="directions">
            <a href={`https://www.google.com/maps/search/?api=1&query=${meet.lat},${meet.lon}`} target="_blank" rel="noreferrer">⌁ OPEN IN GOOGLE MAPS</a>
            <a href={`https://maps.apple.com/?ll=${meet.lat},${meet.lon}`} target="_blank" rel="noreferrer">⌁ OPEN IN APPLE MAPS</a>
          </div>
        </div>

        <aside className="detail-side">
          <div className="detail-map">
            <MeetMap center={[meet.lat, meet.lon]} zoom={13} />
          </div>
        </aside>
      </section>
    </main>
  );
}
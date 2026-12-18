import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MeetMap from '@/components/MeetMap';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';

const date = v => new Intl.DateTimeFormat('en-IE', { weekday: 'short', day: '2-digit', month: 'short' }).format(new Date(v));
const time = v => new Intl.DateTimeFormat('en-IE', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(v));
const label = meet => (meet.category || 'Meet').replace('CarsCoffee', 'Cars & Coffee');

const categoryOptions = ['ALL', 'JDM', 'German', 'Supercars', 'Track', 'Classic', 'Cars & Coffee', 'Rally', 'Drift', 'Charity'];
const STOCK_LINK = 'https://www.instagram.com/brian_uzii?gwpx=MTU4MzdrbnR2cDd3eg%3D%3D';

function FilterDrawer({ onClose, floating }) {
  const { filters, setFilters, clearFilters } = useApp();
  const set = (key, value) => setFilters({ ...filters, [key]: value });
  const switches = [['recent', 'Next 7 Days'], ['savedOnly', 'Saved Only'], ['familyFriendly', 'Family Friendly Only'], ['weekend', 'This Weekend'], ['featuredOnly', 'Featured Only']];
  return (
    <aside className={floating ? 'filter-drawer floating' : 'filter-drawer'} aria-label="Meet filters">
      <div className="filter-head"><h2>FILTERS</h2><button className="filter-close" onClick={onClose} aria-label="Close filters">×</button></div>
      <div className="filter-body">
        <p className="filter-label">CATEGORY</p>
        <div className="filter-categories">{categoryOptions.map(category => <button key={category} className={filters.category === category ? 'active' : ''} onClick={() => set('category', category)}>{category === 'ALL' ? 'ALL MEETS' : category}</button>)}</div>
        <div className="filter-rule" />
        {switches.map(([key, text]) => <label className="filter-switch" key={key}>{text}<button className={filters[key] ? 'switch on' : 'switch'} onClick={() => set(key, !filters[key])}><b /></button></label>)}
        <button className="clear-filters" onClick={clearFilters}>CLEAR ALL</button>
      </div>
    </aside>
  );
}

function Header({ filtersOpen, setFiltersOpen, menuOpen, setMenuOpen }) {
  const { theme, toggleTheme } = useTheme();
  const { simpleView, setSimpleView, filters, setFilters } = useApp();
  const activeCount = (filters.category !== 'ALL' ? 1 : 0) + ['recent', 'savedOnly', 'familyFriendly', 'weekend', 'featuredOnly'].filter(key => filters[key]).length;
  return (
    <header className="site-header">
      <a className="brand" href="/"><i />CRYSTAL.MEETS</a>
      <label className="list-toggle"><button className={simpleView ? 'switch on' : 'switch'} onClick={() => setSimpleView(!simpleView)}><b /></button><span className="lt-full">JUST SHOW ME THE LIST</span><span className="lt-short">LIST ONLY</span></label>
      <button className={filters.recent ? 'quick-pill on' : 'quick-pill'} onClick={() => setFilters({ ...filters, recent: !filters.recent })} aria-pressed={filters.recent}>NEXT 7 DAYS</button>
      <button className="theme-button" onClick={toggleTheme}>{theme === 'dark' ? '☼' : '◐'}</button>
      <div className="header-actions">
        <button className={filtersOpen || activeCount ? 'active-action' : ''} onClick={() => setFiltersOpen(!filtersOpen)}>⌕ FILTERS{activeCount ? ` · ${activeCount}` : ''}</button>
        <Link className="header-button" to="/submit">⊞ SUBMIT<span className="hide-sm"> A MEET</span></Link>
        <button onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>{menuOpen ? '✕' : '☰'}</button>
      </div>
      {menuOpen && <div className="menu-backdrop" onClick={() => setMenuOpen(false)} />}
      {menuOpen && <div className="menu-panel"><button>SIGN IN</button><a href={STOCK_LINK} target="_blank" rel="noreferrer">INSTAGRAM</a></div>}
    </header>
  );
}

export default function Discover() {
  const { meets, featured, selectedMeetId, setSelectedMeetId, simpleView } = useApp(); const navigate = useNavigate(); const open = meet => navigate(`/meet/${meet.meet_id}`); const [filtersOpen, setFiltersOpen] = useState(false); const [menuOpen, setMenuOpen] = useState(false);
  return <main className="app-shell"><Header filtersOpen={filtersOpen} setFiltersOpen={setFiltersOpen} menuOpen={menuOpen} setMenuOpen={setMenuOpen} /><section className="featured-rail"><p className="eyebrow">✧ FEATURED · PROMOTED</p><div className="featured-row">{featured.slice(0, 3).map(meet => <button key={meet.meet_id} className="featured-card" style={{ backgroundImage: `linear-gradient(90deg,rgba(10,13,15,.18),rgba(10,13,15,.7)),url(${meet.image})` }} onClick={() => open(meet)}><span><b>{label(meet)}</b><small>{date(meet.date)}</small></span><strong>{meet.name}</strong><em>⌖ {meet.location_name}</em></button>)}</div></section><section className={simpleView ? 'discover-body list-only' : 'discover-body'}><aside className="meet-list">{meets.length ? meets.map(meet => <article className={meet.meet_id === selectedMeetId ? 'meet-card selected' : 'meet-card'} key={meet.meet_id} onMouseEnter={() => setSelectedMeetId(meet.meet_id)} onClick={() => open(meet)}><img src={meet.image} alt="" /><div><p className="tags"><span>{label(meet)}</span>{meet.featured && <b>FEATURED</b>}</p><button className="meet-name">{meet.name}</button><small>▣ {date(meet.date)} · {time(meet.date)}<br />⌖ {meet.location_name}</small></div></article>) : <div className="empty-meets"><h2>No meets match</h2><p>Try clearing filters or checking again later.</p></div>}</aside>{!simpleView && <div className="map-panel"><MeetMap />{filtersOpen && <FilterDrawer onClose={() => setFiltersOpen(false)} />}<i className="corner tl" /><i className="corner tr" /><i className="corner bl" /><i className="corner br" /></div>}</section>{simpleView && filtersOpen && <FilterDrawer floating onClose={() => setFiltersOpen(false)} />}</main>;
}
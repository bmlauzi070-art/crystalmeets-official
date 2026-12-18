import React from 'react';
import { Link } from 'react-router-dom';

// Swap this for the Crystal Meets Instagram account link.
const INSTAGRAM_URL = 'https://www.instagram.com/brian_uzii?gwpx=MTU4MzdrbnR2cDd3eg%3D%3D';

export default function SubmitMeet() {
  return (
    <main className="submit-page">
      <header className="submit-header"><Link to="/">← BACK</Link><h1>SUBMIT A MEET</h1></header>
      <section className="submit-form">
        <p className="submit-intro">Running a meet? Message us on Instagram with the name, date, time, location and a photo, and we&apos;ll get it on the map.</p>
        <a className="submit-cta" href={INSTAGRAM_URL} target="_blank" rel="noreferrer">MESSAGE US ON INSTAGRAM</a>
      </section>
    </main>
  );
}
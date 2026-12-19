'use client';
export default function ErrorPage({reset}:{reset:()=>void}){return <main id="main" className="error-page"><h1>A brief interruption.</h1><p>We couldn’t load this page.</p><button onClick={reset}>Try again ↗</button></main>;}

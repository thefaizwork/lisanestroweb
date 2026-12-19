'use client';
import dynamic from 'next/dynamic';

const Preloader = dynamic(() => import('./preloader'), { ssr: false });
const Cursor = dynamic(() => import('./cursor'), { ssr: false });

export function ClientShell() {
  return (
    <>
      <Preloader />
      <Cursor />
    </>
  );
}

'use client';
import dynamic from 'next/dynamic';
import Preloader from './preloader';

const Cursor = dynamic(() => import('./cursor'), { ssr: false });

export function ClientShell() {
  return (
    <>
      <Preloader />
      <Cursor />
    </>
  );
}

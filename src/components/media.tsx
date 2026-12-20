'use client';
import { useEffect, useRef, useState } from 'react';
import type { Project } from '@/lib/types';

const visibleVideos = new Set<HTMLVideoElement>();

function syncPlayback() {
  let count = 0;
  for (const video of visibleVideos) {
    if (document.hidden || count >= 2) {
      video.pause();
      continue;
    }
    count++;
    void video.play().catch(() => {});
  }
}

export function Media({ project, expanded = false }: { project: Project; expanded?: boolean }) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const [near, setNear] = useState(expanded);
  const [loaded, setLoaded] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [manual, setManual] = useState(false);

  // Detect reduced-motion / save-data
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const update = () => setQuiet(reduced.matches || !!connection?.saveData);
    update();
    reduced.addEventListener('change', update);
    return () => reduced.removeEventListener('change', update);
  }, []);

  // Near-viewport detection — sets near=true once element is close
  useEffect(() => {
    if (expanded) return;
    if (!frame.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setNear(true); },
      { rootMargin: '400px' }
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [expanded]);

  // Video viewport play/pause
  useEffect(() => {
    const element = video.current;
    if (!element || !near || expanded) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && (!quiet || manual)) {
          visibleVideos.add(element);
        } else {
          visibleVideos.delete(element);
          element.pause();
        }
        syncPlayback();
      },
      { threshold: 0.2 }
    );
    observer.observe(element);
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      observer.disconnect();
      visibleVideos.delete(element);
      element.pause();
      syncPlayback();
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, [near, quiet, manual, expanded]);

  const small = project.variants.find(v => v.format === 'mp4' && v.width <= 640)?.src;

  // Poster src — used as placeholder until media loads
  const posterSrc = project.poster ?? undefined;

  return (
    <div
      ref={frame}
      className={`media-frame${loaded ? ' loaded' : ''}`}
      style={{ aspectRatio: `${project.width}/${project.height}` }}
    >
      {project.type === 'video' ? (
        <>
          {/* Always show poster until video loads */}
          {!loaded && posterSrc && (
            <img
              src={posterSrc}
              alt=""
              aria-hidden="true"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }}
              width={project.width}
              height={project.height}
            />
          )}
          <video
            ref={video}
            width={project.width}
            height={project.height}
            poster={posterSrc}
            muted={!expanded}
            loop
            playsInline
            controls={expanded}
            preload={expanded ? 'metadata' : 'none'}
            onLoadedData={() => setLoaded(true)}
            style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.35s ease' }}
          >
            {near && (
              <>
                {(small && !expanded) && (
                  <source src={small} media="(max-width: 700px)" type="video/mp4" />
                )}
                <source src={project.src} type="video/mp4" />
              </>
            )}
          </video>
        </>
      ) : (
        <picture>
          {!project.animated && project.variants.some(v => v.format === 'avif') && (
            <source
              type="image/avif"
              srcSet={project.variants
                .filter(v => v.format === 'avif')
                .map(v => `${v.src} ${v.width}w`)
                .join(',')}
              sizes={expanded ? '90vw' : '(max-width: 650px) 100vw, (max-width: 1000px) 50vw, 33vw'}
            />
          )}
          <img
            src={
              project.animated && quiet && !manual && posterSrc
                ? posterSrc
                : near
                  ? project.src
                  : posterSrc ?? project.src
            }
            alt={project.title}
            width={project.width}
            height={project.height}
            loading={expanded ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={() => setLoaded(true)}
            srcSet={
              !project.animated
                ? project.variants
                    .filter(v => v.format === 'webp')
                    .map(v => `${v.src} ${v.width}w`)
                    .join(',') || undefined
                : undefined
            }
            sizes="(max-width:650px) 100vw, (max-width:1000px) 50vw, 33vw"
          />
        </picture>
      )}

      {quiet && project.animated && !expanded && (
        <button
          className="play-toggle"
          onClick={event => {
            event.stopPropagation();
            setManual(!manual);
          }}
        >
          {manual ? 'Pause preview' : 'Play preview'}
        </button>
      )}
    </div>
  );
}

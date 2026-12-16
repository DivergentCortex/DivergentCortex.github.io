import type { CSSProperties } from 'react'
import './Backdrop.css'
import { useBackdropFilm } from './useBackdropFilm'

/** The master artwork every Backdrop layer is cut from, for a page that composes its own marks from the same scene. */
export const backdropArtwork = '/brand-media/brand_artwork/divergent-cortex-nested-doorways.png'

/** The film behind every main-site page, and the still shown in its place. */
export const backdropFilm = '/brand-media/beyond-the-portal-assets/beyond-the-portal-1440p.mp4'
export const backdropFilmPoster = '/brand-media/beyond-the-portal-assets/divergent-cortex-beyond-the-portal.png'

interface BackdropProps {
  /** Tints the haze: threshold (default), frost, verdant or sodium. */
  light?: string
  /** Darkens the scene so dense content stays readable over it. */
  dim?: boolean
  /** The background film, the same page prop the portal reads. Defaults to the shared film; an empty string leaves the still. */
  backgroundVideo?: string
}

/** The shared scene behind every page: blurred atmosphere, the film over its poster still, and a still haze. The parent must be positioned and isolated. */
export function Backdrop({ light, dim = false, backgroundVideo = backdropFilm }: BackdropProps) {
  const { video, state } = useBackdropFilm(backgroundVideo)
  const style = { '--backdrop-artwork': `url("${backdropArtwork}")`, '--backdrop-poster': `url("${backdropFilmPoster}")` } as CSSProperties
  return (
    <div className="cortex-backdrop" data-light={light} data-dim={dim || undefined} data-film={backgroundVideo ? state : 'still'} aria-hidden="true" style={style}>
      <div className="cortex-backdrop__atmosphere" />
      <div className="cortex-backdrop__still" />
      {backgroundVideo ? <video ref={video} className="cortex-backdrop__film" src={backgroundVideo} poster={backdropFilmPoster} muted loop playsInline autoPlay preload="auto" tabIndex={-1} aria-hidden="true" /> : null}
      <div className="cortex-backdrop__fog" />
    </div>
  )
}

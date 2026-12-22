export type BackdropFilmState = 'film' | 'still'

export interface BackdropFilmFailure {
  kind: 'playback' | 'media'
  error: Error | MediaError | null
}

export interface BackdropFilmOptions {
  mediaQuery?: string
  onState?: (state: BackdropFilmState) => void
  /** The film is running: called each time play() succeeds, so again after a hidden tab returns. */
  onPlaying?: () => void
  onFailure?: (failure: BackdropFilmFailure) => void
}

export interface BackdropFilmController {
  start: () => void
  stop: () => void
  sync: () => void
  getState: () => BackdropFilmState | ''
}

export function createBackdropFilm(video: HTMLVideoElement, options?: BackdropFilmOptions): BackdropFilmController

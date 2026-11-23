import './Thumbnails.css'

export interface Thumbnail {
  /** Stable identity; also the React key. */
  id: string
  /** Where the image is read from: a served path or an object URL of a file not sent yet. */
  src: string
  /** What the image is, for assistive technology and the hover title. */
  label: string
}

interface ThumbnailsProps {
  items: readonly Thumbnail[]
  /** Accessible name of the group, e.g. "Screenshots on this message". */
  label: string
  /** With this set each image carries a remove button, for images staged and not sent yet. Without it each opens at full size. */
  onRemove?: (id: string) => void
}

/** A row of small images: screenshots staged on a composer or attached to a message. Renders nothing when empty. */
export function Thumbnails({ items, label, onRemove }: ThumbnailsProps) {
  if (items.length === 0) return null
  return (
    <span className="cortex-thumbs" role="group" aria-label={label}>
      {items.map((item) => onRemove === undefined ? (
        <a key={item.id} className="cortex-thumbs__item" href={item.src} target="_blank" rel="noreferrer" title={item.label}>
          <img className="cortex-thumbs__image" src={item.src} alt={item.label} loading="lazy" />
        </a>
      ) : (
        <span key={item.id} className="cortex-thumbs__item" title={item.label}>
          <img className="cortex-thumbs__image" src={item.src} alt={item.label} />
          <button type="button" className="cortex-thumbs__remove" aria-label={`Remove ${item.label}`} onClick={() => onRemove(item.id)}>×</button>
        </span>
      ))}
    </span>
  )
}

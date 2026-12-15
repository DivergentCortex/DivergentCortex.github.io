import './Loader.css'

/** `viewport` holds a screen of height while a long list loads, so the controls under it do not jump. */
export type LoaderVariant = 'spinner' | 'skeleton' | 'inline' | 'page' | 'button' | 'viewport'

interface LoaderProps {
  variant?: LoaderVariant
  label?: string
}

const SKELETON_BARS = ['heading', 'body', 'detail'] as const

/** All pending states use this owner, including button content. */
export function Loader({ variant = 'spinner', label = 'Loading' }: LoaderProps) {
  const content = variant === 'skeleton' ? (
    SKELETON_BARS.map((bar) => <span key={bar} className="loader__bar" />)
  ) : (
    <><span className="loader__spinner" aria-hidden="true" /><span>{label}</span></>
  )
  if (variant === 'button') {
    return <span className="loader loader--button" role="status">{content}</span>
  }
  return (
    <div className={`loader loader--${variant}`} role="status" aria-label={variant === 'skeleton' ? label : undefined}>
      {content}
    </div>
  )
}

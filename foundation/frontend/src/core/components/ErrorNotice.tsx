import './ErrorNotice.css'

interface ErrorNoticeProps {
  title: string
  detail?: string
}

/** The single failure surface: says what failed and, when known, why. */
export function ErrorNotice({ title, detail }: ErrorNoticeProps) {
  return (
    <div className="error-notice" role="alert">
      <p className="error-notice__title">{title}</p>
      {detail !== undefined && <p className="error-notice__detail">{detail}</p>}
    </div>
  )
}

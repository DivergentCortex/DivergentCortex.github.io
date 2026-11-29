import type { ReactNode } from 'react'
import './ListDetail.css'

/** A list beside the detail of its chosen item. The detail drops under the list when the page is narrow. */
export function ListDetail({ list, detail }: { list: ReactNode; detail: ReactNode }) {
  return (
    <div className="cortex-list-detail">
      <div className="cortex-list-detail__list">{list}</div>
      <div className="cortex-list-detail__detail">{detail}</div>
    </div>
  )
}

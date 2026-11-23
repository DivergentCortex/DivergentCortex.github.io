import markUrl from '../../../../../brand-media/site/brand-mark.png'
import './BrandMark.css'

/** The Divergent Cortex mark: the dimensional full-colour doorway, trimmed from brand-media/DivergentCortex_Media/icons/1024/divergent-cortex-mark-dimensional-1024.png. Decorative; its height is set by the container and its width follows. */
export function BrandMark() {
  return <img className="cortex-brand-mark" src={markUrl} alt="" aria-hidden="true" draggable={false} />
}

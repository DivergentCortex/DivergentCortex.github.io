import markUrl from './divergent-cortex-doorway-logo.png'
import './BrandMark.css'

/** The Divergent Cortex mark: the dimensional full-colour doorway, trimmed from brand-media/DivergentCortex_Media/icons/1024/divergent-cortex-mark-dimensional-1024.png. Decorative and not a control. Without `light` its height is set by the container and its width follows. With a door light (threshold, frost, verdant, sodium or nebula) it is a project's mark at the doorway size, tinted by that light, for a title or a label. */
export function BrandMark({ light }: { light?: string } = {}) {
  return <img className="cortex-brand-mark" data-light={light} src={markUrl} alt="" aria-hidden="true" draggable={false} />
}

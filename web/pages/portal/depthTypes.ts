/** One architecture or engineering item in a doorway's depth view. */
export interface DepthItem {
  title: string
  text: string
  points?: readonly string[]
}

/** One demo route a depth view points to. */
export interface DepthLink {
  title: string
  href: string
  text: string
}

/** The depth view of one doorway, exactly as `showcase.json` serves it. */
export interface ProductDepth {
  problem: string
  architecture: readonly DepthItem[]
  engineering: readonly DepthItem[]
  differs: string
  status: string
  explore: readonly DepthLink[]
}

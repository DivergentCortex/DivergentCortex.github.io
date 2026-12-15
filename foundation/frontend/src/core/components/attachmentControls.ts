import { createContext, type ReactNode } from 'react'

/** The attach controls an AttachmentField hands to the message editor inside it, so they share one row with the text tools. */
export const AttachmentControlsContext = createContext<ReactNode>(null)

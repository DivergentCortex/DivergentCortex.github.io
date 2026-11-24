import { Component, type ReactNode } from 'react'
import { ErrorNotice } from './ErrorNotice'

interface ErrorBoundaryProps {
  /** What failed, in the operator's words. The thrown message follows as detail. */
  title: string
  children: ReactNode
}

interface ErrorBoundaryState { error: Error | null }

/** Keeps one panel's render failure inside that panel: the shell and every sibling stay usable. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  render() {
    return this.state.error === null
      ? this.props.children
      : <ErrorNotice title={this.props.title} detail={this.state.error.message} />
  }
}

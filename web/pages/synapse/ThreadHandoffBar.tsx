interface ThreadHandoffBarProps {
  staged: ReadonlySet<number>
  clearStaged: () => void
}
function HandoffButton({ children, disabled = true, onClick }: { children: React.ReactNode; disabled?: boolean; onClick?: () => void }) {
  return <button type="button" className="cortex-button" data-slot="button" data-variant="quiet" data-size="small" disabled={disabled} onClick={onClick}><span className="cortex-button__face">{children}</span></button>
}
export function ThreadHandoffBar({ staged, clearStaged }: ThreadHandoffBarProps) {
  return <div className="synapse-handoff" aria-label="Hand-off to advisor">
    <div className="synapse-handoff__actions">
      <HandoffButton>Copy unsent</HandoffButton><HandoffButton>Copy selected</HandoffButton>
      <HandoffButton>−</HandoffButton><HandoffButton>Copy last 10</HandoffButton><HandoffButton>+</HandoffButton>
      <span className="synapse-handoff__spacer" />
      <HandoffButton>mark read</HandoffButton>
      <HandoffButton disabled={staged.size === 0} onClick={clearStaged}>clear staged</HandoffButton>
      <HandoffButton>reset sent</HandoffButton>
    </div>
    <div className="synapse-handoff__legend"><span>□ unsent</span><span className="synapse-handoff__staged">■ staged</span><span>■ sent to advisor</span><span className="synapse-thread-new">● new to you</span></div>
  </div>
}

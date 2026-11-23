import { Button } from './Button'

export function InfoButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <Button variant="quiet" compact aria-label={label} onClick={onClick}>?</Button>
}

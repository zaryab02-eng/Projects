import Card from '../ui/Card.jsx'
import Button from '../ui/Button.jsx'

export default function PlanCard({ plan, onEdit, onDelete }) {
  return (
    <Card className="p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h4 className="font-display text-lg">{plan.name}</h4>
        <span className="font-mono text-xs font-semibold rounded-full bg-copper-500/10 text-copper-400 px-3 py-1.5">{plan.durationDays} days</span>
      </div>
      <p className="font-mono text-3xl tracking-tight font-semibold mb-2">₹{plan.fee}</p>
      <div className="flex gap-2 mt-auto border-t border-ink-700 pt-4">
        <Button variant="secondary" size="sm" className="flex-1" onClick={() => onEdit(plan)}>Edit</Button>
        <Button variant="ghost" size="sm" className="flex-1" onClick={() => onDelete(plan)}>Delete</Button>
      </div>
    </Card>
  )
}

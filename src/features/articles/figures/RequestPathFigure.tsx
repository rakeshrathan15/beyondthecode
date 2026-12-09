import { TracePlayer } from '@/features/playground/simulators/request-lifecycle/TracePlayer'
import { FigureFrame } from './FigureFrame'

export default function RequestPathFigure() {
  return (
    <FigureFrame caption="A successful POST request, one step at a time. Pause it, or step through every scenario in the lab.">
      <div className="mx-auto max-w-md"><TracePlayer /></div>
    </FigureFrame>
  )
}

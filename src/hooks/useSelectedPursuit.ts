import { useSearchParams } from 'react-router-dom'

/** Selected pursuit lives in the URL (?pursuit=JO-…) so the flyout state is linkable — like the Figma prototype frames "My Work + flyout" / "Board + flyout". */
export function useSelectedPursuit() {
  const [params, setParams] = useSearchParams()
  const id = params.get('pursuit')
  const title = params.get('title') ?? ''
  const open = (pid: string, t: string) => setParams({ pursuit: pid, title: t })
  const close = () => setParams({})
  return { id, title, open, close }
}

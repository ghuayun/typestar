import { useParams } from 'react-router-dom'
export default function Play() {
  const { levelId } = useParams()
  return <div>TODO: Play levelId={levelId}</div>
}

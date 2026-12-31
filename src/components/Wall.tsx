import { useState } from 'react'
import DriftWall from './vendor/DriftWall'

/** The photos are all in the gallery below with their descriptions, so the wall itself is hidden from screen readers. */
export default function Wall({ photos }: { photos: string[] }) {
  const [on, setOn] = useState(true)
  return (
    <>
      <div aria-hidden="true" className="wall-view">
        <DriftWall items={photos.map((image) => ({ image }))} columns={7} tileWidth={300} tileHeight={205} gap={14} radius={2} tilt={20} turn={-16} roll={4} depth={90}
          speed={on ? 22 : 0} parallax={0.8} lift={50} fade={0.3} dim={0.96} overlayColor="#101c3155" />
      </div>
      <button className="button quiet wall-stop" onClick={() => setOn(!on)}>{on ? 'Hold the photos still' : 'Let the photos drift'}</button>
    </>
  )
}

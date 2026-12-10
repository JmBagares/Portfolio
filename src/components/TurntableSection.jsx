import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { useTheme } from '../theme/ThemeContext'
import VinylPlayer from './VinylPlayer'

export default function TurntableSection() {
  const { theme } = useTheme()

  return (
    <section id="records" className="band" aria-labelledby="records-title">
      <div className="band__inner shell">
        <div className="band__header">
          <div className="section-title">
            <p className="eyebrow mono">Side B</p>
            <h2 id="records-title" className="display h2">Pick a record. Restyle the site.</h2>
          </div>
          <div className="band__intro">
            <p>
              Drag a record onto the platter, or tap a sleeve to load it. Each one changes the
              palette, type and motion.
            </p>
            <span className="pill mono">{`Theme / ${theme.name}`}</span>
          </div>
        </div>

        <DndProvider backend={HTML5Backend}>
          <VinylPlayer />
        </DndProvider>
      </div>
    </section>
  )
}

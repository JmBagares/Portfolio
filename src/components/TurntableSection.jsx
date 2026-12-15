import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { useTheme } from '../theme/ThemeContext'
import ThemeBandLayer from '../theme/ThemeBandLayer'
import ThemeSlot from '../theme/ThemeSlot'
import VinylPlayer from './VinylPlayer'

/* The applied theme's name. Only the pill reads the theme, so a theme change,
   which commits inside the theme wave, does not re-render the turntable. */
function ThemePill() {
  const { theme } = useTheme()

  return <span className="pill mono">{`Theme / ${theme.name}`}</span>
}

export default function TurntableSection() {
  return (
    <section id="records" className="band" aria-labelledby="records-title">
      <ThemeBandLayer />
      <div className="band__print" aria-hidden="true" data-base-layer="" />
      <div className="band__inner shell">
        <div className="band__header">
          <div className="section-title">
            <ThemeSlot name="bandTitle" />
            <p className="eyebrow mono">Side B</p>
            <h2 id="records-title" className="display h2" data-band-title="">Pick a record. Restyle the site.</h2>
          </div>
          <div className="band__intro">
            <p>
              Drag a record onto the platter, or tap a sleeve to load it. Each one changes the
              palette, type and motion.
            </p>
            <ThemePill />
          </div>
        </div>

        <DndProvider backend={HTML5Backend}>
          <VinylPlayer />
        </DndProvider>
      </div>
    </section>
  )
}

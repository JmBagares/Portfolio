import cover from '../../../assets/BG/corduroy-dreams.webp'

// The owner's cover, the same file and URL as the record's sleeve in the stack, so it is usually decoded already.
const PICTURE = { backgroundImage: `url("${cover}")` }

/**
 * The deck slot: the record lies on its own sleeve. Three copies of the cover step down and to the right under the
 * platter, the two behind fading, like the nested frames on the cover. Static.
 */
export default function DeckSleeve() {
  return (
    <div className="corduroy-dreams-deck">
      <div className="corduroy-dreams-deck__sleeve corduroy-dreams-deck__sleeve--far" style={PICTURE} />
      <div className="corduroy-dreams-deck__sleeve corduroy-dreams-deck__sleeve--near" style={PICTURE} />
      <div className="corduroy-dreams-deck__sleeve corduroy-dreams-deck__sleeve--front" style={PICTURE} />
    </div>
  )
}

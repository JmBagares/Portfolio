// Adapted from Motion Primitives "Animated Group" (https://motion-primitives.com/docs/animated-group).
// MIT License, Copyright (c) 2024 ibelick; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS; the group and its items are `m.g` from motion/react inside the site's MotionProvider, instead
// of motion.create(as); the items take the 'zoom' preset's spring (stiffness 300, damping 20) between two named
// states, 'rest' and 'puff', instead of an entrance from hidden. The group mounts at rest (initial={false}), so its
// first frame is the finished picture; each time the `ripple` count goes up it puffs once, item by item, and
// settles back. Each item scales from its own top edge (transform-box: fill-box).
import { Children, useState } from 'react'
import { m } from 'motion/react'
import MotionProvider from '../../../../motion/MotionProvider'

const ZOOM_SPRING = { type: 'spring', stiffness: 300, damping: 20 }

const CONTAINER = {
  rest: { transition: { staggerChildren: 0.035 } },
  puff: { transition: { staggerChildren: 0.035 } },
}

const ITEM = {
  rest: { scale: 1, transition: ZOOM_SPRING },
  puff: { scale: 1.14, transition: ZOOM_SPRING },
}

const ITEM_STYLE = { transformBox: 'fill-box', originY: 0 }

export default function PuffGroup({ ripple, children }) {
  // The ripple last played out; a group mounted later starts at rest.
  const [shown, setShown] = useState(ripple)

  return (
    <MotionProvider>
      <m.g
        initial={false}
        animate={shown === ripple ? 'rest' : 'puff'}
        variants={CONTAINER}
        onAnimationComplete={(definition) => {
          if (definition === 'puff') {
            setShown(ripple)
          }
        }}
      >
        {Children.map(children, (child, index) => (
          <m.g key={index} variants={ITEM} style={ITEM_STYLE}>
            {child}
          </m.g>
        ))}
      </m.g>
    </MotionProvider>
  )
}

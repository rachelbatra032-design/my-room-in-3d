// All measurements are in metres, estimated from the perspective of the room photos.
//
//                 back wall (desk · window · bookshelf)
//            ┌──────────────────────────────────────────┐
//  left wall │                                          │ right wall
//  (closet,  │                                          │ (window, bed)
//  photos)   │                                          │
//            └──────────────────────────────────────────┘
//                 front wall (hidden when you look in)
export const W = 4.5 // left to right (x)
export const D = 5.4 // back to front (z)
export const H = 3.15 // floor to ceiling (y)

export const LEFT = -W / 2
export const RIGHT = W / 2
export const BACK = -D / 2
export const FRONT = D / 2
export const WALL = 0.16 // wall thickness

// Openings, shared by the wall geometry and the things that hang in them.
export const backWindow = { x0: -0.62, x1: 0.68, y0: 0.1, y1: 2.5 }
export const rightWindow = { z0: BACK + 0.98, z1: BACK + 2.25, y0: 0.1, y1: 2.5 }
export const closetDoor = { z0: BACK + 0.68, z1: BACK + 1.55, y1: 2.28 }

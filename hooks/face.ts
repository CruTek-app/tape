// The CruTek face, blue and white. Everything about it is in this file, so it can
// be swapped for another.
// Three rings on a black disc. Nothing moves: a moving picture keeps the graphics
// chip busy. Warm and cold are a soft halo BEHIND the disc.

export type Mood = 'warm' | 'cold' | 'none'

/** The terminal's face, and its color. */
export const FACE_TEXT = '(◉)'
export const FACE_TEXT_COLOR = '#3A72C4'

/** Pixels across, halo included; the rings themselves are 22 across. */
export const FACE_SIZE = 32

const HALO = { warm: '#FF5A1F', cold: '#5CC8F5' } as const

const halo = (mood: Mood) =>
  mood === 'none'
    ? ''
    : `<defs><radialGradient id="g"><stop offset="0.6" stop-color="${HALO[mood]}" stop-opacity="0.95"/>` +
      `<stop offset="0.78" stop-color="${HALO[mood]}" stop-opacity="0.5"/>` +
      `<stop offset="1" stop-color="${HALO[mood]}" stop-opacity="0"/></radialGradient></defs>` +
      `<circle cx="50" cy="50" r="67" fill="url(#g)"/>`

const draw = (mood: Mood) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-17 -17 134 134" width="${FACE_SIZE}" height="${FACE_SIZE}">` +
  halo(mood) +
  '<circle cx="50" cy="50" r="46" fill="#000000"/>' +
  '<circle cx="50" cy="50" r="43" fill="none" stroke="#3A72C4" stroke-width="6"/>' +
  '<circle cx="50" cy="50" r="36.5" fill="none" stroke="#F4F6F5" stroke-width="3"/>' +
  '<circle cx="50" cy="50" r="25.5" fill="none" stroke="#5B9BF0" stroke-width="5"/>' +
  '</svg>'

/** Built once: the same string each time. */
export const FACE: Readonly<Record<Mood, string>> = {
  warm: draw('warm'),
  cold: draw('cold'),
  none: draw('none'),
}

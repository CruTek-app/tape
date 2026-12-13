// The CruTek face, blue and white. Everything about it is in this file, so it can
// be swapped for another.
// Three rings on a black disc. The rings never change color or shape; only the
// inner one breathes, slowly. Warm and cold are a soft halo BEHIND the disc.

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
      `<circle class="halo" cx="50" cy="50" r="67" fill="url(#g)"/>`

const draw = (mood: Mood) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-17 -17 134 134" width="${FACE_SIZE}" height="${FACE_SIZE}">` +
  '<style>' +
  '.ring{transform-origin:50px 50px;animation:breathe 9.4s ease-in-out infinite}' +
  '.halo{animation:glow 9.4s ease-in-out infinite}' +
  '@keyframes breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.054)}}' +
  '@keyframes glow{0%,100%{opacity:.8}50%{opacity:1}}' +
  '@media (prefers-reduced-motion:reduce){.ring,.halo{animation:none}}' +
  '</style>' +
  halo(mood) +
  '<circle cx="50" cy="50" r="46" fill="#000000"/>' +
  '<circle cx="50" cy="50" r="43" fill="none" stroke="#3A72C4" stroke-width="6"/>' +
  '<circle cx="50" cy="50" r="36.5" fill="none" stroke="#F4F6F5" stroke-width="3"/>' +
  '<circle class="ring" cx="50" cy="50" r="25.5" fill="none" stroke="#5B9BF0" stroke-width="5"/>' +
  '</svg>'

/** Built once: the same string each time, so a redraw never restarts the motion. */
export const FACE: Readonly<Record<Mood, string>> = {
  warm: draw('warm'),
  cold: draw('cold'),
  none: draw('none'),
}

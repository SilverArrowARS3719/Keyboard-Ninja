let ctx: AudioContext | null = null
let noise: AudioBuffer | null = null
let muted = false
export const setMuted = (m: boolean) => { muted = m }
function ac() {
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  if (!noise) {
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.06), ctx.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  return ctx
}
function tone(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.04, slide = 0) {
  if (muted) return
  const c = ac(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime
  o.type = type; o.frequency.setValueAtTime(freq, t)
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur)
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur)
}
// Mechanical-keyboard click: a filtered noise burst (the "click") plus a short low thump (the "thock").
function click(freq: number, vol: number, thump: number) {
  if (muted) return
  const c = ac(), t = c.currentTime
  const src = c.createBufferSource(); src.buffer = noise
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq * (0.9 + Math.random() * 0.25); bp.Q.value = 1.4
  const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045)
  src.connect(bp).connect(g).connect(c.destination); src.start(t); src.stop(t + 0.05)
  const o = c.createOscillator(), og = c.createGain()
  o.type = 'sine'; o.frequency.setValueAtTime(thump * (0.95 + Math.random() * 0.1), t); o.frequency.exponentialRampToValueAtTime(thump * 0.5, t + 0.06)
  og.gain.setValueAtTime(vol * 0.9, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.07)
  o.connect(og).connect(c.destination); o.start(t); o.stop(t + 0.08)
}
export const sfx = {
  tick: () => click(3200, 0.5, 170),
  space: () => click(1800, 0.7, 110),
  err: () => { tone(110, 0.14, 'sawtooth', 0.06); click(900, 0.5, 90) },
  slash: () => tone(1800, 0.12, 'sawtooth', 0.035, -1400),
  gong: () => { tone(110, 1.2, 'sine', 0.12); tone(220, 0.9, 'triangle', 0.05) },
  fail: () => tone(200, 0.5, 'sawtooth', 0.06, -140),
}

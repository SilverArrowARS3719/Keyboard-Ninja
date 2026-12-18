import { LEVELS } from '../src/data/levels'
const texts = LEVELS.map(l => l.text)
const dup = texts.length - new Set(texts).size
const short = LEVELS.filter(l => l.text.length < 140).length
const bad = texts.filter(t => /\s{2}|[^\x20-\x7e]|["()#]/.test(t) || t !== t.trim()).length
const min = Math.min(...texts.map(t => t.length)), avg = Math.round(texts.reduce((a, t) => a + t.length, 0) / texts.length)
console.log({ total: texts.length, dup, short, bad, min, avg })
if (texts.length !== 600 || dup || short || bad) throw new Error('content check failed')
console.log('OK')
console.log(LEVELS[0].text, '\n', LEVELS[299].text)

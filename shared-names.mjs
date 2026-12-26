// Jugadores de data/players.json que se llaman igual que uno de la NHL, NBA o NFL (Josh Allen, Will Smith...). Sus ventas
// solo se aceptan si algo dice que son de béisbol (sportCheck.js). Genera data/shared-names.json.
// Uso: node shared-names.mjs, después de regenerar data/players.json

import { readFile, writeFile } from 'node:fs/promises'
import { normalizeText } from './cardParser.js'

const FEEDS = ['hockey', 'basketball'].map(sport => `https://alberttsg.github.io/${sport}-prices/players.json`)
const NFL = 'https://github.com/nflverse/nflverse-data/releases/download/players/players.csv'

const get = async (url) => {
  const res = await fetch(url)
  if(!res.ok) throw new Error(`${res.status} ${url}`)
  return res
}
const clean = (name) => normalizeText(name).trim().replace(/ (jr|sr|ii|iii|iv)$/, '')

const lists = await Promise.all(FEEDS.map(async url => (await (await get(url)).json()).map(([name]) => name)))
// display_name es la segunda columna; ningún nombre lleva comas
const nfl = (await (await get(NFL)).text()).split('\n')
if(nfl[0].split(',')[1] !== 'display_name') throw new Error('Ha cambiado el formato de la lista de la NFL')
const others = new Set([...lists.flat(), ...nfl.slice(1).map(line => line.split(',')[1]?.replace(/"/g, '')).filter(Boolean)].map(clean))

const players = JSON.parse(await readFile('data/players.json', 'utf8'))
const shared = players.filter(([name]) => others.has(clean(name))).map(([, slug]) => slug).sort()
await writeFile('data/shared-names.json', JSON.stringify(shared) + '\n')
console.log(`${shared.length} nombres compartidos`)

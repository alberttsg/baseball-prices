// La búsqueda en la API es por nombre de jugador y la mayoría de las ventas llegan sin deporte: entran cartas de
// jugadores de otros deportes (y boxeadores, luchadores...) que se llaman igual. Una venta solo se acepta si algo dice
// que es del deporte de la app. Es el mismo archivo en baseball-prices y hockey-prices; lo de cada deporte está en
// sportRules.js.
//
// Cada venta cuenta a favor (el deporte de la API, palabras o equipos del título, un set que solo es de este deporte),
// en contra (lo mismo de otro deporte) o es dudosa. Las dudosas dependen de las demás ventas del mismo nombre (learn,
// con todos los días guardados en raw/): se aceptan si ese nombre es claramente de este deporte. Con los nombres que
// tiene también un jugador de otra liga (data/shared-names.json) se exige mucho más. Ante la duda se descarta

import { normalizeText } from './cardParser.js'

// Mínimo de ventas a favor, parte de ellas sobre todas las del nombre y máximo en contra (sobre favor + contra)
const TRUST = {
  own: { votes: 1, share: 0.15, against: 0.2 },
  shared: { votes: 10, share: 0.3, against: 0.03 },
}

export const createSportCheck = ({ sport, rules, sharedNames, parser }) => {
  const shared = new Set(sharedNames)
  const words = rules.words.map(normalizeText)
  const otherWords = rules.otherWords.map(normalizeText)
  // slug (o 'slug:alias') -> { yes, no, doubt }
  const names = new Map()
  // Los alias se cuentan aparte: "Crosby" a secas también puede ser Maxx Crosby y no dice nada de "Sidney Crosby"
  const nameKey = (title) => {
    const found = parser.findPlayer(normalizeText(title))
    if(!found) return null
    const matched = found.matched.trim().replace(/ /g, '-')
    return found.slug.startsWith(matched) ? found.slug : `${found.slug}:${matched}`
  }

  // 2 de este deporte por el título o el set, 1 solo porque lo dice la API, -1 de otro, 0 no se sabe. card: null si el parser la ha descartado
  const vote = (sale, card) => {
    const text = normalizeText(sale.title)
    if(sale.sport && sale.sport !== sport) return -1
    if(otherWords.some(word => text.includes(word))) return -1
    if(words.some(word => text.includes(word))) return 2
    if(card && rules.isOwnCard(card, text, shared.has(card.player))) return 2
    return sale.sport === sport ? 1 : 0
  }

  const learn = (sales) => {
    for (const sale of sales) {
      const card = parser.read(sale)
      const player = nameKey(sale.title)
      if(!player) continue
      const value = vote(sale, card)
      // Descartada por otra cosa (lotes, reproducciones...): solo interesa si es de otro deporte
      if(!card && value >= 0) continue
      if(!names.has(player)) names.set(player, { yes: 0, no: 0, doubt: 0 })
      names.get(player)[value > 0 ? 'yes' : value < 0 ? 'no' : 'doubt']++
    }
  }

  // player: slug o 'slug:alias'
  const isTrusted = (player) => {
    const { yes, no, doubt } = names.get(player) || { yes: 0, no: 0, doubt: 0 }
    const min = shared.has(player.split(':')[0]) ? TRUST.shared : TRUST.own
    return yes >= min.votes && yes / (yes + no + doubt) >= min.share && no / (yes + no) <= min.against
  }

  const accepts = (sale, card) => {
    const value = vote(sale, card)
    if(value < 0) return false
    // La API se equivoca a veces de deporte: con un nombre compartido no basta con lo que diga ella
    return value === 2 || (value === 1 && !shared.has(card.player)) || isTrusted(nameKey(sale.title))
  }

  // Carta ya publicada de un día sin ventas en bruto (no se sabe el título): por el nombre, el set y el año
  const acceptsPublished = (player, card) => isTrusted(player) || (!names.has(player) && !shared.has(player)) || rules.isOwnCard(card, ' ', shared.has(player))

  return { learn, accepts, acceptsPublished, vote, isTrusted, names, shared }
}

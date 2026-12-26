// Lo que distingue una carta de béisbol de las de otros deportes (sportCheck.js)

// Marcas sin cartas de la NFL, la NBA ni la NHL entre 2016 y 2022 (Bowman, hasta 2020: después está Bowman University):
// las de un nombre compartido son de béisbol. Fuera las que mezclan deportes (Allen & Ginter, Topps Now, Finest...)
const TOPPS_SETS = /^(topps( (chrome( (update|black|sapphire|platinum anniversary|logofractor))?|update|heritage.*|archives.*|gallery|tribute|tier one|inception|five star|definitive|fire|pristine|gold label|holiday|total|mini))?|stadium club( chrome)?|triple threads|museum collection|bowman( (chrome( (draft|sapphire))?|draft|sterling|platinum|inception|heritage|mega box|transcendent))?|bowman's best)$/i
// Sets solo de béisbol, de cualquier año
const BASEBALL_SETS = /^(topps (gypsy queen|big league|opening day|pro debut|heritage minor league|heritage high number|206|project 2020|japan edition|diamond icons|brooklyn collection)|diamond kings|sp legendary cuts|upper deck minor league|play ball|red man|t20[567]|cracker jack|diamond stars)$/i
// Códigos de Bowman y Topps Update (BCP-100, CPA-XX, US175)
const BASEBALL_NUMBER = /^(BCP|BDC|BCPA|CPA|CDA|BDP)-|^USC?\d+$/
// Otras ediciones de esas marcas
const OTHER_EDITIONS = [' university ', ' bowman u ', ' mcdonalds ', ' all american ', ' olympic', ' team usa ']

export default {
  words: [
    'baseball', 'mlb', 'milb', 'minor league', 'major league', 'world series', 'home run', 'cy young', 'negro league', 'pitcher', 'shortstop', 'outfielder', 'cooperstown',
    // Apodos que no usa ningún equipo de otra liga (Rangers, Cardinals, Giants, Senators... necesitan la ciudad)
    'yankees', 'red sox', 'orioles', 'blue jays', 'devil rays', 'rays', 'white sox', 'guardians', 'cleveland indians', 'detroit tigers', 'royals', 'minnesota twins', 'twins',
    'astros', 'angels', 'oakland athletics', 'athletics', 'oakland as', 'mariners', 'texas rangers', 'braves', 'marlins', 'mets', 'phillies', 'nationals', 'expos', 'cubs', 'reds',
    'brewers', 'pirates', 'diamondbacks', 'dbacks', 'd backs', 'rockies', 'dodgers', 'padres', 'san francisco giants', 'sf giants', 'st louis browns', 'seattle pilots',
  ],
  otherWords: [
    'nfl', 'nba', 'wnba', 'nhl', 'football', 'basketball', 'hockey', 'soccer', 'ufc', 'mma', 'wwe', 'wwf', 'wrestling', 'boxing', 'boxer', 'heavyweight', 'formula 1', 'f1', 'golf', 'tennis', 'nascar', 'racing', 'ringside', 'battle arena',
    'premier league', 'champions league', 'uefa', 'fifa', 'world cup', 'qb', 'quarterback', 'touchdown', 'heisman', 'super bowl', 'gridiron', 'young guns', 'future watch', 'o pee chee platinum', 'stanley cup',
    'nba hoops', 'panini hoops', 'court kings', 'bowman university', 'bowman u',
    'bills', 'chiefs', 'cowboys', 'eagles', 'packers', 'steelers', 'ravens', 'bengals', 'texans', 'colts', 'titans', 'jaguars', 'broncos', 'raiders', 'chargers', 'dolphins', 'patriots', 'lions', 'bears', 'vikings',
    'saints', 'falcons', 'buccaneers', 'seahawks', '49ers', 'commanders', 'redskins', 'carolina panthers', 'florida panthers', 'new york jets', 'winnipeg jets', 'cleveland browns', 'los angeles rams', 'la rams',
    'lakers', 'celtics', 'warriors', 'knicks', 'bulls', 'bucks', 'spurs', 'clippers', 'mavericks', 'nuggets', 'timberwolves', 'pelicans', 'grizzlies', 'trail blazers', '76ers', 'sixers', 'raptors', 'cavaliers',
    'pistons', 'pacers', 'hornets', 'wizards', 'miami heat', 'phoenix suns', 'orlando magic', 'utah jazz', 'brooklyn nets', 'atlanta hawks', 'houston rockets', 'sacramento kings', 'los angeles kings',
    'maple leafs', 'canadiens', 'bruins', 'blackhawks', 'penguins', 'red wings', 'oilers', 'flyers', 'canucks', 'sabres', 'islanders', 'avalanche', 'golden knights', 'kraken', 'predators', 'blue jackets', 'new york rangers', 'ny rangers',
  ],
  // Sin nada en el título: por el set, el número y el año. shared: el nombre es también el de un jugador de otra liga
  isOwnCard: ({ set, number, year }, text, shared) => {
    if(OTHER_EDITIONS.some(e => text.includes(e))) return false
    if(/^bowman (chrome )?draft$/i.test(set || '') && year >= 2016 && year <= 2024) return true
    const onlyBaseball = year >= 2016 && year <= (/^bowman/i.test(set || '') ? 2020 : 2022)
    if(set && BASEBALL_SETS.test(set) && (!shared || year <= 2024)) return true
    if(shared) return onlyBaseball && !!set && TOPPS_SETS.test(set)
    // Topps antiguas: las de otros deportes son de nombres compartidos
    if(/^topps/i.test(set || '') && year >= 1951 && year <= 1980) return true
    return (!!number && BASEBALL_NUMBER.test(number)) || /^bowman/i.test(set || '')
  },
}

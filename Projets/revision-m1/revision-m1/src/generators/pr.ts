/**
 * Générateurs d'exercices — Protocoles & Programmation Réseau.
 * Lecture d'octets d'une trame, drapeaux TCP, TTL, fragmentation, préfixe commun,
 * multicast vers MAC, numéros de séquence, routage direct ou indirect.
 */
import type { Generator, Question } from '@/lib/types'
import { pick, randInt } from '@/lib/random'
import { balancedChoices, steps } from './explain'

/** Conversion détaillée d'un octet hexadécimal : 0xC0 = 12 × 16 + 0 = 192 */
const hexDetail = (n: number) => {
  const h = hex2(n)
  return `\`${h}\` = $${parseInt(h[0], 16)} \\times 16 + ${parseInt(h[1], 16)} = ${n}$`
}

const hex2 = (n: number) => n.toString(16).toUpperCase().padStart(2, '0')
const bin8 = (n: number) => n.toString(2).padStart(8, '0')

function input(q: string, accept: string[], explain: string, numeric = false): Question {
  return { id: '', subject: 'pr', chapter: '', level: 2, type: 'input', q, accept, explain, ...(numeric ? { numeric } : {}) }
}

const SERVICES: [number, string][] = [
  [21, 'FTP'], [22, 'SSH'], [23, 'Telnet'], [25, 'SMTP'], [53, 'DNS'], [80, 'HTTP'],
  [110, 'POP3'], [123, 'NTP'], [143, 'IMAP'], [443, 'HTTPS'],
]

const FLAGS: [number, string][] = [
  [0x02, 'SYN'], [0x12, 'SYN + ACK'], [0x10, 'ACK'], [0x18, 'PSH + ACK'], [0x14, 'RST + ACK'], [0x11, 'FIN + ACK'], [0x04, 'RST'],
]

export const prGenerators: Generator[] = [
  {
    id: 'pr-ip-hexa',
    subject: 'pr',
    chapter: 'trames',
    title: 'Adresse IP en hexadécimal',
    description: 'Convertir les 4 octets d’une adresse IP lus dans un dump en notation pointée.',
    make: (rand) => {
      const octets = [pick(rand, [192, 193, 164, 172, 201, 10, 88]), randInt(rand, 0, 255), randInt(rand, 0, 255), randInt(rand, 1, 254)]
      const ip = octets.join('.')
      return input(
        `Dans un dump, l’adresse IP source se lit \`${octets.map(hex2).join(' ')}\`. Quelle est cette adresse en notation décimale pointée ?`,
        [ip],
        steps(
          'Une adresse IPv4 fait 4 octets ; chaque octet s’écrit avec 2 chiffres hexadécimaux. On convertit chaque octet séparément (chiffre de gauche × 16 + chiffre de droite ; A = 10 … F = 15).',
          [...octets.map((o, i) => `Octet ${i + 1} : ${hexDetail(o)}.`), 'On les sépare par des points, dans l’ordre du dump.'],
          `\`${ip}\``,
        ),
      )
    },
  },
  {
    id: 'pr-port-hexa',
    subject: 'pr',
    chapter: 'trames',
    title: 'Port et service',
    description: 'Lire un numéro de port sur 2 octets big-endian et reconnaître le service.',
    make: (rand) => {
      const [port, service] = pick(rand, SERVICES)
      return input(
        `Dans l’en-tête TCP/UDP, le port destination vaut \`${hex2(port >> 8)} ${hex2(port & 255)}\`. Quel est ce port (en décimal) ?`,
        [String(port)],
        steps(
          'Un port tient sur 2 octets, écrits en big-endian (octet de poids fort d’abord) : port = premier octet × 256 + second octet.',
          [
            `Premier octet : ${hexDetail(port >> 8)}.`,
            `Second octet : ${hexDetail(port & 255)}.`,
            `Port : $${port >> 8} \\times 256 + ${port & 255} = ${port}$, c’est le port de **${service}**.`,
          ],
          String(port),
        ),
        true,
      )
    },
  },
  {
    id: 'pr-drapeaux',
    subject: 'pr',
    chapter: 'trames',
    title: 'Octet de drapeaux TCP',
    description: 'Décoder l’octet de drapeaux d’un segment TCP.',
    make: (rand) => {
      const [value, label] = pick(rand, FLAGS)
      const names = ['CWR', 'ECE', 'URG', 'ACK', 'PSH', 'RST', 'SYN', 'FIN']
      const bits = bin8(value)
      // Choix équilibrés en longueur : la bonne réponse (parfois un seul drapeau, parfois
      // deux) ne doit pas se repérer au fait qu'elle est la plus longue de la liste.
      const { choices, answer } = balancedChoices(rand, label, FLAGS.map(([, l]) => l))
      return {
        id: '', subject: 'pr', chapter: '', level: 2, type: 'mcq',
        q: `L’octet de drapeaux d’un segment TCP vaut \`${hex2(value)}\`. Quels drapeaux sont positionnés ?`,
        choices,
        answer,
        explain: steps(
          'Écrire l’octet en binaire puis lire chaque bit : du poids fort au poids faible, CWR, ECE, URG, ACK, PSH, RST, SYN, FIN.',
          [
            `$0x${hex2(value)}$ : \`${hex2(value)[0]}\` = \`${bits.slice(0, 4)}\`, \`${hex2(value)[1]}\` = \`${bits.slice(4)}\`, soit \`${bits}\`.`,
            'Lecture : ' + names.map((n, i) => `${n} = ${bits[i]}`).join(', ') + '.',
            `Bits à 1 : ${names.filter((_, i) => bits[i] === '1').join(' + ')}.`,
          ],
          label,
        ),
      }
    },
  },
  {
    id: 'pr-ttl',
    subject: 'pr',
    chapter: 'trames',
    title: 'Routeurs traversés (TTL)',
    description: 'Estimer le nombre de routeurs traversés à partir du TTL observé.',
    make: (rand) => {
      const start = pick(rand, [64, 128, 255])
      const hops = randInt(rand, 1, 15)
      const observed = start - hops
      const sys = start === 64 ? 'Linux' : start === 128 ? 'Windows' : 'un équipement réseau'
      return input(
        `Un paquet émis par ${sys} arrive avec un TTL de \`${hex2(observed)}\` (en hexadécimal). Combien de routeurs a-t-il traversés ?`,
        [String(hops)],
        steps(
          'Chaque routeur décrémente le TTL de 1. On connaît la valeur de départ habituelle du système (64 Linux, 128 Windows, 255 équipements réseau) : la différence donne le nombre de routeurs.',
          [`TTL observé : ${hexDetail(observed)}.`, `Valeur de départ pour ${sys} : ${start}.`, `Routeurs traversés : $${start} - ${observed} = ${hops}$.`],
          String(hops),
        ),
        true,
      )
    },
  },
  {
    id: 'pr-fragments',
    subject: 'pr',
    chapter: 'fragmentation',
    title: 'Fragmentation IP',
    description: 'Calculer le nombre de fragments, un offset ou une taille de fragment.',
    make: (rand) => {
      const mtu = pick(rand, [576, 1000, 1006, 1280, 1500])
      const total = randInt(rand, mtu + 100, 4 * mtu)
      const data = total - 20
      const d = Math.floor((mtu - 20) / 8) * 8
      const n = Math.ceil(data / d)
      const k = randInt(rand, 1, n)
      const sizeK = k < n ? d : data - (n - 1) * d
      const ask = pick(rand, ['nombre', 'offset', 'taille'] as const)
      // Étapes communes aux trois questions
      const base = [
        `Données à transporter (sans l’en-tête d’origine) : $${total} - 20 = ${data}$ octets.`,
        `Place pour les données dans un fragment : $${mtu} - 20 = ${mtu - 20}$, arrondi au multiple de 8 inférieur (l’offset compte par 8 octets) : $\\lfloor ${mtu - 20}/8 \\rfloor \\times 8 = ${d}$.`,
        `Nombre de fragments : $\\lceil ${data}/${d} \\rceil = ${n}$ (${n - 1} plein${n > 2 ? 's' : ''} de ${d}, puis le reste $${data} - ${(n - 1) * d} = ${data - (n - 1) * d}$).`,
      ]
      const method = 'Découper les données (pas l’en-tête) en morceaux multiples de 8 ; chaque fragment reçoit son propre en-tête IP de 20 octets.'
      if (ask === 'nombre')
        return input(`Un datagramme IP de **${total} octets** (en-tête de 20) doit traverser un réseau de **MTU ${mtu}**. En combien de fragments est-il découpé ?`, [String(n)], steps(method, base, String(n)), true)
      if (ask === 'offset')
        return input(
          `Un datagramme IP de **${total} octets** (en-tête de 20) traverse un réseau de **MTU ${mtu}**. Quelle est la valeur du champ **offset** du fragment n°${k} ?`,
          [String(((k - 1) * d) / 8)],
          steps(method, [...base, `Le fragment n°${k} commence à l’octet $(${k} - 1) \\times ${d} = ${(k - 1) * d}$ des données.`, `Offset (en unités de 8 octets) : $${(k - 1) * d} / 8 = ${((k - 1) * d) / 8}$.`], String(((k - 1) * d) / 8)),
          true,
        )
      return input(
        `Un datagramme IP de **${total} octets** (en-tête de 20) traverse un réseau de **MTU ${mtu}**. Quelle est la **longueur totale** (en-tête compris) du fragment n°${k} ?`,
        [String(sizeK + 20)],
        steps(method, [...base, `Le fragment n°${k} transporte ${sizeK} octets de données${k === n ? ' (le reste)' : ''}.`, `Avec son en-tête : $${sizeK} + 20 = ${sizeK + 20}$ octets.`], String(sizeK + 20)),
        true,
      )
    },
  },
  {
    id: 'pr-prefixe-commun',
    subject: 'pr',
    chapter: 'adressage',
    title: 'Préfixe maximal commun',
    description: 'Deux machines du même LAN échangent de l’ARP : quel est le préfixe maximal du réseau ?',
    make: (rand) => {
      const a3 = randInt(rand, 0, 255)
      let b3 = randInt(rand, 0, 255)
      if (b3 === a3) b3 = a3 ^ 1
      const base = `${pick(rand, [200, 193, 164, 172])}.${randInt(rand, 0, 255)}`
      const a = `${base}.${a3}.${randInt(rand, 1, 254)}`
      const b = `${base}.${b3}.${randInt(rand, 1, 254)}`
      let common = 0
      while (common < 8 && bin8(a3)[common] === bin8(b3)[common]) common++
      const prefix = 16 + common
      return input(
        `Les machines \`${a}\` et \`${b}\` échangent une requête et une réponse ARP. Quelle est la **taille maximale** du préfixe de leur réseau ?`,
        [`/${prefix}`, String(prefix)],
        steps(
          'ARP ne traverse pas les routeurs : les deux machines sont dans le même réseau, donc leurs bits réseau sont identiques. Le préfixe ne peut pas dépasser le nombre de bits de tête communs.',
          [
            'Les deux premiers octets sont identiques : 16 bits communs.',
            `Troisième octet en binaire : $${a3} = ${bin8(a3)}$ et $${b3} = ${bin8(b3)}$.`,
            `Bits identiques en tête : ${common} (le bit n°${common + 1} diffère).`,
            `Préfixe maximal : $16 + ${common} = ${prefix}$.`,
          ],
          `/${prefix}`,
        ),
      )
    },
  },
  {
    id: 'pr-multicast-mac',
    subject: 'pr',
    chapter: 'adressage',
    title: 'Multicast IPv4 vers MAC',
    description: 'Calculer l’adresse MAC associée à un groupe multicast.',
    make: (rand) => {
      const o1 = randInt(rand, 224, 239)
      const o2 = randInt(rand, 0, 255)
      const o3 = randInt(rand, 0, 255)
      const o4 = randInt(rand, 0, 255)
      const mac = ['01', '00', '5E', hex2(o2 & 0x7f), hex2(o3), hex2(o4)].join(':')
      return input(
        `Quelle adresse MAC (format \`01:00:5E:xx:xx:xx\`) correspond au groupe multicast \`${o1}.${o2}.${o3}.${o4}\` ?`,
        [mac, mac.replace(/:/g, '-'), mac.toLowerCase()],
        steps(
          'La MAC multicast est `01:00:5E` suivi des **23 derniers bits** de l’adresse IP : le bit de poids fort du 2e octet est toujours mis à 0.',
          [
            `Le premier octet (${o1}) est ignoré : il indique seulement que c’est du multicast.`,
            `Deuxième octet : $${o2} = ${bin8(o2)}_2$ ; on force le premier bit à 0 → \`${bin8(o2 & 0x7f)}\` = ${o2 & 0x7f} = \`${hex2(o2 & 0x7f)}\`.`,
            `Troisième et quatrième octets recopiés : ${o3} = \`${hex2(o3)}\`, ${o4} = \`${hex2(o4)}\`.`,
          ],
          `\`${mac}\``,
        ),
      )
    },
  },
  {
    id: 'pr-sequence',
    subject: 'pr',
    chapter: 'tcp',
    title: 'Numéros de séquence et d’acquittement',
    description: 'Suivre seq et ack pendant la poignée de main et l’envoi de données.',
    make: (rand) => {
      const x = randInt(rand, 1000, 900000)
      const y = randInt(rand, 1000, 900000)
      const len = randInt(rand, 10, 1460)
      const variant = pick(rand, ['synack', 'ack', 'data'] as const)
      if (variant === 'synack')
        return input(`Le client envoie un SYN avec seq = ${x}. Quelle valeur d’**ack** porte le SYN+ACK du serveur ?`, [String(x + 1)],
          steps('L’ack annonce le numéro du prochain octet attendu. Un SYN ne porte pas de données mais consomme un numéro de séquence.', [`Le SYN occupe le numéro ${x}.`, `Le prochain numéro attendu est $${x} + 1 = ${x + 1}$.`], String(x + 1)), true)
      if (variant === 'ack')
        return input(`Poignée de main : SYN (seq = ${x}), puis SYN+ACK (seq = ${y}, ack = ${x + 1}). Quelle valeur d’**ack** porte le troisième segment ?`, [String(y + 1)],
          steps('Le troisième segment acquitte le SYN du serveur, qui consomme lui aussi un numéro de séquence.', [`Le SYN+ACK du serveur porte seq = ${y}.`, `Le client attend ensuite l’octet $${y} + 1 = ${y + 1}$ : c’est son ack.`], String(y + 1)), true)
      return input(
        `Après la poignée de main, le client envoie un segment de **${len} octets** de données avec seq = ${x + 1}. Quel **ack** le serveur renvoie-t-il s’il a tout reçu ?`,
        [String(x + 1 + len)],
        steps('L’ack = numéro du prochain octet attendu = premier octet reçu + nombre d’octets reçus.', [`Le segment couvre les octets ${x + 1} à ${x + len}.`, `Prochain octet attendu : $${x + 1} + ${len} = ${x + 1 + len}$.`], String(x + 1 + len)),
        true,
      )
    },
  },
  {
    id: 'pr-direct',
    subject: 'pr',
    chapter: 'routage',
    title: 'Routage direct ou indirect',
    description: 'Une machine peut-elle joindre une autre directement (ARP) ou doit-elle passer par sa passerelle ?',
    make: (rand) => {
      const prefix = pick(rand, [16, 18, 20, 22, 24, 26])
      const toInt = (o: number[]) => ((o[0] << 24) | (o[1] << 16) | (o[2] << 8) | o[3]) >>> 0
      const toIp = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.')
      const mask = (0xffffffff << (32 - prefix)) >>> 0
      const s = [pick(rand, [164, 192, 172, 10]), randInt(rand, 0, 255), randInt(rand, 0, 255), randInt(rand, 1, 254)]
      const sInt = toInt(s)
      const same = rand() < 0.5
      const size = 2 ** (32 - prefix)
      const dInt = same ? ((sInt & mask) + randInt(rand, 1, size - 2)) >>> 0 : ((sInt & mask) + size * randInt(rand, 1, 3) + randInt(rand, 1, size - 2)) >>> 0
      const direct = (sInt & mask) === (dInt & mask)
      return {
        id: '', subject: 'pr', chapter: '', level: 2, type: 'tf',
        q: `La machine \`${toIp(sInt)}/${prefix}\` envoie un datagramme à \`${toIp(dInt)}\`. Elle fait une requête ARP pour l’adresse de la **destination** (routage direct).`,
        answer: direct,
        explain: steps(
          'L’émetteur applique SON masque à sa propre adresse et à celle de la destination : mêmes réseaux → livraison directe ; sinon → passerelle.',
          [
            `Masque /${prefix} : \`${toIp(mask)}\`.`,
            `Émetteur ET masque : \`${toIp(sInt & mask)}\`.`,
            `Destination ET masque : \`${toIp(dInt & mask)}\`.`,
            direct ? 'Égaux : routage direct, la requête ARP porte sur la destination elle-même.' : 'Différents : routage indirect, la requête ARP porte sur la passerelle, et la trame part vers la MAC de la passerelle (l’IP destination ne change pas).',
          ],
          direct ? 'Vrai' : 'Faux',
        ),
      }
    },
  },
]

/**
 * Générateurs d'exercices — Administration réseau.
 * Calculs de sous-réseaux, longest match, congestion TCP, timers, débit, DNS inverse.
 */
import type { Generator, Question } from '@/lib/types'
import { pick, randInt } from '@/lib/random'
import { steps } from './explain'

/* ---------- Outils IPv4 ---------- */

const ipToInt = (ip: string) => ip.split('.').reduce((acc, o) => (acc << 8) + Number(o), 0) >>> 0
const intToIp = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.')
const maskOf = (prefix: number) => (prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0)
const toBin8 = (n: number) => n.toString(2).padStart(8, '0')

/** Adresse IPv4 aléatoire « réaliste » (on évite 0, 127 et le multicast) */
function randomIp(rand: () => number): string {
  const first = pick(rand, [10, 172, 192, 164, 193, 201, 132, 88])
  return [first, randInt(rand, 0, 255), randInt(rand, 0, 255), randInt(rand, 1, 254)].join('.')
}

/** Petite question « réponse courte » commune à tous les générateurs */
function input(q: string, accept: string[], explain: string, numeric = false): Question {
  return { id: '', subject: 'ar', chapter: '', level: 2, type: 'input', q, accept, explain, ...(numeric ? { numeric } : {}) }
}

/** Explication détaillée du calcul réseau/broadcast dans l'octet où tombe le masque */
function subnetExplanation(ip: string, prefix: number): string {
  const mask = maskOf(prefix)
  const net = ipToInt(ip) & mask
  const bcast = (net | (~mask >>> 0)) >>> 0
  const octetIndex = Math.min(3, Math.floor(prefix / 8))
  const ipOctet = Number(ip.split('.')[octetIndex])
  const maskOctet = (mask >>> (24 - 8 * octetIndex)) & 255
  const block = 256 - maskOctet
  const start = Math.floor(ipOctet / block) * block
  return steps(
    'L’adresse réseau garde les bits réseau et met les bits machine à 0 ; la diffusion met les bits machine à 1. Seul l’octet où tombe la frontière du masque demande un calcul.',
    [
      `Masque /${prefix} : ${prefix} bits à 1 puis ${32 - prefix} à 0, soit \`${intToIp(mask)}\`.`,
      prefix % 8 !== 0
        ? `Octet n°${octetIndex + 1} du masque : $${maskOctet} = ${toBin8(maskOctet)}_2$. Les sous-réseaux avancent par blocs de $256 - ${maskOctet} = ${block}$ dans cet octet.`
        : 'Le masque tombe pile entre deux octets : on garde les octets réseau tels quels et on met les autres à 0.',
      ...(prefix % 8 !== 0
        ? [`L’adresse a ${ipOctet} dans cet octet ($${ipOctet} = ${toBin8(ipOctet)}_2$). Plus grand multiple de ${block} inférieur ou égal : $${Math.floor(ipOctet / block)} \\times ${block} = ${start}$ (début du bloc) ; le bloc va jusqu’à $${start} + ${block} - 1 = ${start + block - 1}$.`]
        : []),
      `Octets suivants : 0 pour le réseau, 255 pour la diffusion.`,
      `Réseau \`${intToIp(net)}\`, diffusion \`${intToIp(bcast)}\` ; machines de \`${intToIp(net + 1)}\` à \`${intToIp(bcast - 1)}\`.`,
    ],
  )
}

const randomPrefix = (rand: () => number) => pick(rand, [17, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30])

/* ---------- Générateurs ---------- */

export const arGenerators: Generator[] = [
  {
    id: 'ar-reseau',
    subject: 'ar',
    chapter: 'adressage',
    title: 'Adresse réseau d’une machine',
    description: 'Trouver l’adresse du sous-réseau à partir d’une adresse et d’un préfixe CIDR.',
    make: (rand) => {
      const ip = randomIp(rand)
      const prefix = randomPrefix(rand)
      const net = intToIp(ipToInt(ip) & maskOf(prefix))
      return input(`Quelle est l’adresse **réseau** de \`${ip}/${prefix}\` ?`, [net], subnetExplanation(ip, prefix))
    },
  },
  {
    id: 'ar-broadcast',
    subject: 'ar',
    chapter: 'adressage',
    title: 'Adresse de diffusion',
    description: 'Calculer le broadcast d’un sous-réseau donné en notation CIDR.',
    make: (rand) => {
      const ip = randomIp(rand)
      const prefix = randomPrefix(rand)
      const mask = maskOf(prefix)
      const bcast = intToIp(((ipToInt(ip) & mask) | (~mask >>> 0)) >>> 0)
      return input(`Quelle est l’adresse de **diffusion** du sous-réseau contenant \`${ip}/${prefix}\` ?`, [bcast], subnetExplanation(ip, prefix))
    },
  },
  {
    id: 'ar-hotes',
    subject: 'ar',
    chapter: 'adressage',
    title: 'Nombre de machines utilisables',
    description: 'Combien de machines peut-on adresser dans un préfixe donné ?',
    make: (rand) => {
      const prefix = randInt(rand, 16, 30)
      const hosts = 2 ** (32 - prefix) - 2
      return input(
        `Combien de **machines** peut-on adresser dans un réseau /${prefix} ?`,
        [String(hosts)],
        steps(
          'Un préfixe /p laisse $32 - p$ bits pour numéroter les machines, donc $2^{32-p}$ adresses, dont deux réservées.',
          [
            `Bits machine : $32 - ${prefix} = ${32 - prefix}$.`,
            `Adresses : $2^{${32 - prefix}} = ${2 ** (32 - prefix)}$.`,
            `On retire l’adresse réseau (bits machine tous à 0) et la diffusion (tous à 1) : $${2 ** (32 - prefix)} - 2 = ${hosts}$.`,
          ],
          String(hosts),
        ),
        true,
      )
    },
  },
  {
    id: 'ar-masque',
    subject: 'ar',
    chapter: 'adressage',
    title: 'Préfixe ↔ masque décimal',
    description: 'Convertir un préfixe CIDR en masque pointé, ou l’inverse.',
    make: (rand) => {
      const prefix = randInt(rand, 8, 30)
      const mask = intToIp(maskOf(prefix))
      // Octet par octet : 8 bits à 1 donnent 255, k bits à 1 en tête donnent 256 - 2^(8-k)
      const octets = mask.split('.').map(Number)
      const explain = steps(
        'Un préfixe /p est un masque de p bits à 1 suivis de bits à 0 ; on lit le résultat par octets de 8 bits.',
        [
          `/${prefix} = ${Math.floor(prefix / 8)} octet${Math.floor(prefix / 8) > 1 ? 's' : ''} complet${Math.floor(prefix / 8) > 1 ? 's' : ''} (255)${prefix % 8 ? ` puis ${prefix % 8} bit${prefix % 8 > 1 ? 's' : ''} à 1 dans l’octet suivant` : ''}.`,
          ...(prefix % 8
            ? [`Octet partiel : \`${toBin8(octets[Math.floor(prefix / 8)])}\` = $${[128, 64, 32, 16, 8, 4, 2].slice(0, prefix % 8).join(' + ')} = ${octets[Math.floor(prefix / 8)]}$.`]
            : []),
          `Masque : \`${mask}\`.`,
        ],
        `\`${mask}\` = /${prefix}`,
      )
      return rand() < 0.5
        ? input(`Quel masque décimal pointé correspond au préfixe **/${prefix}** ?`, [mask], explain)
        : input(`Quel est le préfixe CIDR du masque \`${mask}\` ?`, [`/${prefix}`, String(prefix)], explain)
    },
  },
  {
    id: 'ar-prefixe-besoin',
    subject: 'ar',
    chapter: 'adressage',
    title: 'Préfixe adapté à un besoin',
    description: 'Choisir le plus petit sous-réseau pouvant accueillir un nombre de machines.',
    make: (rand) => {
      const need = randInt(rand, 3, 2000)
      let bits = 2
      while (2 ** bits - 2 < need) bits++
      const prefix = 32 - bits
      return input(
        `Quel est le préfixe le plus long (le plus petit réseau) permettant d’adresser **${need} machines** ?`,
        [`/${prefix}`, String(prefix)],
        steps(
          'Chercher le plus petit nombre $h$ de bits machine tel que $2^h - 2 \\ge$ besoin, puis prendre le préfixe $32 - h$.',
          [
            `Avec $h = ${bits - 1}$ : $2^{${bits - 1}} - 2 = ${2 ** (bits - 1) - 2} < ${need}$, trop petit.`,
            `Avec $h = ${bits}$ : $2^{${bits}} - 2 = ${2 ** bits - 2} \\ge ${need}$, ça tient.`,
            `Préfixe : $32 - ${bits} = ${prefix}$.`,
          ],
          `/${prefix}`,
        ),
      )
    },
  },
  {
    id: 'ar-decoupage',
    subject: 'ar',
    chapter: 'adressage',
    title: 'Découpage en sous-réseaux égaux',
    description: 'Découper un réseau en k sous-réseaux de même taille et donner le n-ième (comme l’annale).',
    make: (rand) => {
      const k = pick(rand, [2, 4, 8, 16])
      const base = pick(rand, [24, 23, 22])
      const s = Math.log2(k)
      const ip = randomIp(rand)
      const net = ipToInt(ip) & maskOf(base)
      const n = randInt(rand, 1, k)
      const size = 2 ** (32 - base - s)
      const sub = intToIp(net + (n - 1) * size)
      return input(
        `On découpe \`${intToIp(net)}/${base}\` en **${k} sous-réseaux de même taille**. Quelle est l’adresse (avec son préfixe) du sous-réseau n°${n} ?`,
        [`${sub}/${base + s}`],
        steps(
          `Pour ${k} sous-réseaux égaux, on emprunte $\\log_2 ${k}$ bits à la partie machine ; les sous-réseaux se suivent, chacun de même taille.`,
          [
            `Bits empruntés : $\\log_2 ${k} = ${s}$, nouveau préfixe $/${base} + ${s} = /${base + s}$.`,
            `Taille de chaque sous-réseau : $2^{32 - ${base + s}} = ${size}$ adresses.`,
            `Le n°${n} commence $(${n} - 1) \\times ${size} = ${(n - 1) * size}$ adresses après \`${intToIp(net)}\`.`,
            `En ajoutant ce décalage (retenue d’un octet à l’autre tous les 256) : \`${sub}\`.`,
          ],
          `\`${sub}/${base + s}\``,
        ),
      )
    },
  },
  {
    id: 'ar-vlsm',
    subject: 'ar',
    chapter: 'adressage',
    title: 'Plan d’adressage VLSM',
    description: 'Découper un réseau en sous-réseaux de tailles différentes selon les besoins de chaque service.',
    make: (rand) => {
      const base = pick(rand, [22, 23, 24])
      const net = ipToInt(`${pick(rand, [10, 172, 192])}.${randInt(rand, 0, 255)}.${randInt(rand, 0, 255)}.0`) & maskOf(base)
      const services = ['Direction', 'Compta', 'R&D', 'Accueil', 'Serveurs', 'Wi-Fi invités']
      // 3 à 4 services avec des besoins variés, qui tiennent dans le réseau
      const count = randInt(rand, 3, 4)
      const capacity = 2 ** (32 - base)
      let needs: { name: string; hosts: number }[] = []
      do {
        needs = services
          .slice()
          .sort(() => rand() - 0.5)
          .slice(0, count)
          .map((name) => ({ name, hosts: randInt(rand, 3, Math.floor(capacity / 4)) }))
      } while (needs.reduce((n, x) => n + 2 ** Math.ceil(Math.log2(x.hosts + 2)), 0) > capacity)

      // VLSM : on place d'abord les plus gros sous-réseaux, les uns à la suite des autres
      const sorted = [...needs].sort((a, b) => b.hosts - a.hosts)
      let cursor = net
      const plan = sorted.map((x) => {
        const size = 2 ** Math.ceil(Math.log2(x.hosts + 2))
        const prefix = 32 - Math.log2(size)
        const row = { ...x, size, prefix, addr: intToIp(cursor) }
        cursor += size
        return row
      })
      const target = pick(rand, plan)
      const rows = [
        '| n° | service | machines | + 2 | bloc | préfixe | sous-réseau |',
        '|---:|---|---:|---:|---:|---:|---|',
        ...plan.map((p, i) => `| ${i + 1} | ${p.name} | ${p.hosts} | ${p.hosts + 2} | ${p.size} | /${p.prefix} | ${p.addr}/${p.prefix} |`),
      ].join('\n')

      return input(
        `On dispose du réseau \`${intToIp(net)}/${base}\` et on veut un sous-réseau par service : ${needs.map((x) => `${x.name} (${x.hosts} machines)`).join(', ')}. ` +
          `Avec la méthode VLSM (plus gros besoin d’abord, sous-réseaux placés à la suite à partir du début du réseau), quel sous-réseau obtient **${target.name}** ? Réponds sous la forme \`adresse/préfixe\`.`,
        [`${target.addr}/${target.prefix}`],
        [
          'Méthode VLSM, étape par étape :',
          '1. On trie les besoins du plus grand au plus petit (sinon un petit bloc mal placé peut empêcher l’alignement d’un gros).',
          '2. Pour chaque service, on ajoute 2 adresses (réseau et diffusion : colonne « + 2 »), puis on monte à la puissance de 2 supérieure : c’est la taille du bloc.',
          '3. Le préfixe vaut $32 - \\log_2(\\text{taille})$.',
          '4. On place les blocs les uns après les autres à partir de l’adresse du réseau. Comme les tailles décroissent, chaque bloc tombe automatiquement sur une adresse multiple de sa taille.',
          '',
          rows,
          '',
          `Le service ${target.name} reçoit donc \`${target.addr}/${target.prefix}\` (${target.size} adresses, ${target.size - 2} machines possibles).`,
        ].join('\n'),
      )
    },
  },
  {
    id: 'ar-appartenance',
    subject: 'ar',
    chapter: 'adressage',
    title: 'Même sous-réseau ?',
    description: 'Deux machines avec le même préfixe sont-elles dans le même sous-réseau ?',
    make: (rand) => {
      const prefix = pick(rand, [25, 26, 27, 28, 29])
      const a = randomIp(rand)
      const mask = maskOf(prefix)
      const same = rand() < 0.5
      const size = 2 ** (32 - prefix)
      let bInt = (ipToInt(a) & mask) + randInt(rand, 1, size - 2)
      if (!same) bInt = ((ipToInt(a) & mask) + size * pick(rand, [1, -1]) + randInt(rand, 1, size - 2)) >>> 0
      const b = intToIp(bInt >>> 0)
      const truth = (ipToInt(a) & mask) === (ipToInt(b) & mask)
      return {
        id: '', subject: 'ar', chapter: '', level: 2, type: 'tf',
        q: `Les machines \`${a}/${prefix}\` et \`${b}/${prefix}\` sont dans le **même sous-réseau**.`,
        answer: truth,
        explain: steps(
          'Deux machines sont dans le même sous-réseau si elles ont la même adresse réseau (adresse ET masque).',
          [
            `Masque /${prefix} : blocs de $2^{${32 - prefix}} = ${size}$ adresses dans le dernier octet.`,
            `Première : dernier octet ${a.split('.')[3]}, dans le bloc qui commence à ${Number(a.split('.')[3]) - (Number(a.split('.')[3]) % size)} → réseau \`${intToIp(ipToInt(a) & mask)}\`.`,
            `Seconde : dernier octet ${b.split('.')[3]}, dans le bloc qui commence à ${Number(b.split('.')[3]) - (Number(b.split('.')[3]) % size)} → réseau \`${intToIp(ipToInt(b) & mask)}\`.`,
            truth ? 'Les adresses réseau sont identiques : elles communiquent directement, sans routeur.' : 'Les adresses réseau diffèrent : il faut passer par un routeur.',
          ],
          truth ? 'Vrai' : 'Faux',
        ),
      }
    },
  },
  {
    id: 'ar-longest-match',
    subject: 'ar',
    chapter: 'adressage',
    title: 'Longest match',
    description: 'Choisir la route utilisée parmi plusieurs entrées d’une table de routage.',
    make: (rand) => {
      const dest = randomIp(rand)
      const d = ipToInt(dest)
      // Trois routes qui contiennent la destination, de spécificités différentes, plus la route par défaut
      const prefixes = [8, 16, 24, 26].filter(() => rand() < 0.8)
      if (prefixes.length < 2) prefixes.push(16, 24)
      const unique = [...new Set(prefixes)].sort((x, y) => x - y)
      const gws = ['A', 'B', 'C', 'D']
      const routes = unique.map((p, i) => ({ net: `${intToIp(d & maskOf(p))}/${p}`, gw: gws[i], p }))
      // Une route « piège » qui ne contient pas la destination mais a un long préfixe
      const trapNet = intToIp(((d & maskOf(24)) ^ (1 << 8)) >>> 0)
      const table = [...routes, { net: `${trapNet}/24`, gw: 'E', p: 24 }, { net: '0.0.0.0/0', gw: 'F', p: 0 }]
      const best = routes[routes.length - 1]
      return {
        id: '', subject: 'ar', chapter: '', level: 2, type: 'mcq',
        q: `Table de routage :\n\n| Destination | Passerelle |\n|---|---|\n${table.map((r) => `| ${r.net} | ${r.gw} |`).join('\n')}\n\nVers quelle passerelle part un datagramme pour \`${dest}\` ?`,
        choices: table.map((r) => r.gw),
        ordered: true,
        answer: [table.findIndex((r) => r.gw === best.gw)],
        explain: steps(
          'Règle du plus long préfixe : parmi les routes qui **contiennent** la destination, on prend celle au préfixe le plus long (la plus précise).',
          [
            ...table.map((r) => {
              const [netStr, p] = r.net.split('/')
              const ok = ((d & maskOf(Number(p))) >>> 0) === ipToInt(netStr)
              return `\`${r.net}\` : on garde les ${p} premiers bits de \`${dest}\` → \`${intToIp((d & maskOf(Number(p))) >>> 0)}\` ; ${ok ? 'correspond' : 'ne correspond pas'}.`
            }),
            `Routes candidates : ${[...routes.map((r) => `/${r.p}`), '/0'].join(', ')} ; la plus longue est /${best.p}.`,
          ],
          `passerelle ${best.gw}`,
        ),
      }
    },
  },
  {
    id: 'ar-dns-inverse',
    subject: 'ar',
    chapter: 'services',
    title: 'Nom de résolution inverse',
    description: 'Écrire le nom in-addr.arpa interrogé pour une adresse IPv4.',
    make: (rand) => {
      const ip = randomIp(rand)
      const name = `${ip.split('.').reverse().join('.')}.in-addr.arpa`
      return input(
        `Quel nom DNS est interrogé (type PTR) par \`dig -x ${ip}\` ?`,
        [name, `${name}.`],
        steps(
          'Une recherche inverse demande l’enregistrement PTR d’un nom construit à partir de l’adresse : octets dans l’ordre inverse, puis le domaine `in-addr.arpa`.',
          [
            `Octets de l’adresse : ${ip.split('.').join(', ')}.`,
            `À l’envers : ${ip.split('.').reverse().join('.')} (le plus général à droite, comme dans un nom DNS).`,
            'Ajouter le suffixe `in-addr.arpa`.',
          ],
          `\`${name}.\``,
        ),
      )
    },
  },
  {
    id: 'ar-congestion',
    subject: 'ar',
    chapter: 'tcp',
    title: 'Réaction de TCP à une perte',
    description: 'Nouvelle fenêtre de congestion selon Tahoe/Reno et le type de perte.',
    make: (rand) => {
      const cwnd = pick(rand, [8, 10, 12, 16, 20, 24, 32])
      const algo = pick(rand, ['Tahoe', 'Reno'])
      const event = pick(rand, ['3 ACK dupliqués', 'un timeout'])
      const ssthresh = cwnd / 2
      const newCwnd = algo === 'Reno' && event === '3 ACK dupliqués' ? ssthresh : 1
      const why =
        newCwnd === 1
          ? `${algo === 'Tahoe' ? 'Tahoe repart toujours de 1 MSS en slow start' : 'Sur un timeout (congestion forte), Reno se comporte comme Tahoe'} : CongWin = **1 MSS**.`
          : 'Reno distingue la congestion faible (3 ACK dupliqués) : fast recovery, CongWin = ssthresh = **' + ssthresh + ' MSS**, puis croissance linéaire.'
      return input(
        `Connexion TCP **${algo}**, CongWin = ${cwnd} MSS. L’émetteur détecte ${event}. Quelle est la nouvelle valeur de CongWin (en MSS) ?`,
        [String(newCwnd)],
        steps(
          'Toute perte divise le seuil par deux ; ce qui change entre Tahoe et Reno, c’est la fenêtre de départ après la perte.',
          [
            `Nouveau seuil : ssthresh = CongWin / 2 = ${cwnd} / 2 = ${ssthresh} MSS.`,
            event === 'un timeout' ? 'Un timeout signale une congestion forte (plus rien ne passe).' : '3 ACK dupliqués signalent une congestion faible (des segments passent encore) : retransmission rapide du segment manquant.',
            why.replace(/\*\*/g, ''),
          ],
          `${newCwnd} MSS`,
        ),
        true,
      )
    },
  },
  {
    id: 'ar-slowstart',
    subject: 'ar',
    chapter: 'tcp',
    title: 'Fenêtre après n RTT',
    description: 'Évolution de CongWin en slow start puis en congestion avoidance.',
    make: (rand) => {
      const ssthresh = pick(rand, [8, 16, 32])
      const rtts = randInt(rand, 2, 8)
      let w = 1
      const windows = [w]
      for (let i = 0; i < rtts; i++) {
        w = w < ssthresh ? Math.min(w * 2, ssthresh) : w + 1
        windows.push(w)
      }
      return input(
        `CongWin vaut 1 MSS au départ, ssthresh = ${ssthresh} MSS, aucune perte. Combien vaut CongWin (en MSS) après **${rtts} RTT** ?`,
        [String(w)],
        steps(
          'Slow start : la fenêtre double à chaque RTT tant qu’elle est sous ssthresh (sans le dépasser) ; ensuite, congestion avoidance : +1 MSS par RTT.',
          windows.slice(1).map((v, i) => `Après ${i + 1} RTT : ${windows[i] < ssthresh ? `${windows[i]} < ${ssthresh}, on double → ${v}` : `${windows[i]} ≥ ${ssthresh}, on ajoute 1 → ${v}`}.`),
          `${w} MSS`,
        ),
        true,
      )
    },
  },
  {
    id: 'ar-rtt',
    subject: 'ar',
    chapter: 'tcp',
    title: 'Estimation du RTT et timeout',
    description: 'Appliquer EstimatedRTT, DevRTT et TimeoutInterval (α = 1/8, β = 1/4).',
    make: (rand) => {
      const est = randInt(rand, 8, 30) * 10
      const dev = randInt(rand, 1, 8) * 5
      const sample = est + pick(rand, [-1, 1]) * randInt(rand, 1, 10) * 8
      const newEst = 0.875 * est + 0.125 * sample
      const newDev = 0.75 * dev + 0.25 * Math.abs(sample - newEst)
      const timeout = newEst + 4 * newDev
      const r = (x: number) => Math.round(x * 100) / 100
      return input(
        `EstimatedRTT = ${est} ms, DevRTT = ${dev} ms. Un nouvel échantillon donne SampleRTT = ${sample} ms. Quel est le nouveau **TimeoutInterval** (en ms, arrondi au centième) ?`,
        [String(r(timeout))],
        steps(
          'Mettre à jour la moyenne lissée (α = 1/8), puis l’écart lissé (β = 1/4) avec la NOUVELLE moyenne, puis Timeout = moyenne + 4 écarts.',
          [
            `EstimatedRTT $= 0{,}875 \\times ${est} + 0{,}125 \\times ${sample} = ${r(0.875 * est)} + ${r(0.125 * sample)} = ${r(newEst)}$ ms.`,
            `Écart de l’échantillon : $|${sample} - ${r(newEst)}| = ${r(Math.abs(sample - newEst))}$ ms.`,
            `DevRTT $= 0{,}75 \\times ${dev} + 0{,}25 \\times ${r(Math.abs(sample - newEst))} = ${r(newDev)}$ ms.`,
            `TimeoutInterval $= ${r(newEst)} + 4 \\times ${r(newDev)} = ${r(timeout)}$ ms.`,
          ],
          `${r(timeout)} ms`,
        ),
        true,
      )
    },
  },
  {
    id: 'ar-debit-tcp',
    subject: 'ar',
    chapter: 'tcp',
    title: 'Débit maximal d’une connexion TCP',
    description: 'Calculer RWIN / RTT, avec ou sans window scale.',
    make: (rand) => {
      const win = pick(rand, [8192, 16384, 32768, 65535, 5792])
      const scale = pick(rand, [0, 0, 2, 4, 6])
      const rtt = pick(rand, [10, 20, 40, 50, 80, 100])
      const rwin = win * 2 ** scale
      const bytesPerSec = rwin / (rtt / 1000)
      const kbit = Math.round((bytesPerSec * 8) / 1000)
      return {
        ...input(
          `Fenêtre annoncée ${win} octets${scale ? ` avec un *window scale* de ${scale}` : ''}, RTT = ${rtt} ms. Quel est le débit maximal en **kbit/s** (arrondi) ?`,
          [String(kbit)],
          steps(
            'Sans perte, l’émetteur envoie au plus une fenêtre par aller-retour : débit max = fenêtre / RTT.',
            [
              scale ? `Fenêtre effective : $${win} \\times 2^{${scale}} = ${rwin}$ octets (le window scale multiplie la fenêtre annoncée).` : `Fenêtre : ${rwin} octets.`,
              `RTT en secondes : $${rtt} \\text{ ms} = ${rtt / 1000}$ s.`,
              `Débit : $${rwin} / ${rtt / 1000} \\approx ${Math.round(bytesPerSec)}$ octets/s.`,
              `En kbit/s : $\\times 8$ (bits) puis $/1000$ : $\\approx ${kbit}$ kbit/s.`,
            ],
            `≈ ${kbit} kbit/s`,
          ),
          true,
        ),
        tolerance: Math.max(2, kbit * 0.01),
      } as Question
    },
  },
]

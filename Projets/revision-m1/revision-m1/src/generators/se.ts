/**
 * Générateurs d'exercices — Systèmes embarqués.
 * Manipulation de bits de registre, conversions ms/ticks, périodes FreeRTOS,
 * trames UART, ADC, PWM, timers matériels, échantillonnage, endianness,
 * adressage relatif au PC ARM, memory map et octet d'adresse I2C.
 */
import type { Generator, Question } from '@/lib/types'
import { pick, randInt } from '@/lib/random'
import { steps } from './explain'

const hex = (n: number, digits = 2) => n.toString(16).toUpperCase().padStart(digits, '0')
const bin8 = (n: number) => n.toString(2).padStart(8, '0')

/** Réponse numérique (tolérance absolue optionnelle) */
function num(q: string, value: number, explain: string, tolerance?: number): Question {
  return {
    id: '', subject: 'se', chapter: '', level: 2, type: 'input', q, explain,
    accept: [String(value)], numeric: true,
    ...(tolerance !== undefined ? { tolerance } : {}),
  }
}

/** Réponse hexadécimale : on accepte avec ou sans « 0x », en majuscules ou minuscules */
function hexAnswer(q: string, value: number, digits: number, explain: string): Question {
  const h = hex(value, digits)
  const short = value.toString(16).toUpperCase()
  return {
    id: '', subject: 'se', chapter: '', level: 2, type: 'input', q, explain,
    accept: [`0x${h}`, h, `0x${short}`, short],
  }
}

export const seGenerators: Generator[] = [
  {
    id: 'se-bits-registre',
    subject: 'se',
    chapter: 'baremetal',
    title: 'Bits d’un registre',
    description: 'Appliquer |=, &= ~ ou ^= sur un registre 8 bits et donner la nouvelle valeur.',
    make: (rand) => {
      const reg = randInt(rand, 0, 255)
      const n = randInt(rand, 0, 7)
      const op = pick(rand, ['set', 'clear', 'toggle'] as const)
      const mask = 1 << n
      const result = op === 'set' ? reg | mask : op === 'clear' ? reg & ~mask & 0xff : reg ^ mask
      const code = op === 'set' ? `REG |= (1 << ${n});` : op === 'clear' ? `REG &= ~(1 << ${n});` : `REG ^= (1 << ${n});`
      const verbe = op === 'set' ? 'met le bit à 1' : op === 'clear' ? 'met le bit à 0' : 'inverse le bit'
      return hexAnswer(
        `Le registre 8 bits \`REG\` vaut \`0x${hex(reg)}\`. Que vaut-il après \`${code}\` ? (en hexadécimal)`,
        result,
        2,
        steps(
          `On construit un masque qui n’a qu’un bit à 1 (le bit ${n}), puis : OU pour mettre à 1, ET avec le masque inversé pour mettre à 0, OU exclusif pour inverser. Les autres bits ne bougent pas.`,
          [
            `Registre : \`0x${hex(reg)}\` = \`${bin8(reg)}\` (bit 7 à gauche, bit 0 à droite).`,
            `Masque $1 \\ll ${n}$ = \`${bin8(mask)}\`${op === 'clear' ? ` ; inversé : \`${bin8(~mask & 0xff)}\`` : ''}.`,
            `${op === 'set' ? 'OU' : op === 'clear' ? 'ET' : 'OU exclusif'} bit à bit : \`${bin8(reg)}\` ${op === 'set' ? '|' : op === 'clear' ? '&' : '^'} \`${bin8(op === 'clear' ? ~mask & 0xff : mask)}\` = \`${bin8(result)}\` (l’opération ${verbe} ${n}${(reg & mask) && op === 'set' ? ', déjà à 1 : rien ne change' : !(reg & mask) && op === 'clear' ? ', déjà à 0 : rien ne change' : ''}).`,
            `Retour en hexadécimal par paquets de 4 bits : \`${bin8(result).slice(0, 4)}\` = ${hex(result)[0]}, \`${bin8(result).slice(4)}\` = ${hex(result)[1]}.`,
          ],
          `\`0x${hex(result)}\``,
        ),
      )
    },
  },
  {
    id: 'se-champ-bits',
    subject: 'se',
    chapter: 'baremetal',
    title: 'Extraire un champ de bits',
    description: 'Lire la valeur d’un champ de bits [msb:lsb] dans un registre de 16 bits.',
    make: (rand) => {
      const reg = randInt(rand, 0, 0xffff)
      const width = randInt(rand, 2, 5)
      const lsb = randInt(rand, 0, 15 - width + 1)
      const msb = lsb + width - 1
      const value = (reg >> lsb) & ((1 << width) - 1)
      const bits = reg.toString(2).padStart(16, '0')
      return num(
        `Un registre de 16 bits vaut \`0x${hex(reg, 4)}\`. Quelle est la valeur (en décimal) du champ formé des bits **${msb} à ${lsb}** ?`,
        value,
        steps(
          `Décaler le registre de ${lsb} crans vers la droite pour amener le bit ${lsb} en position 0, puis garder les ${width} bits du bas avec un masque de ${width} uns.`,
          [
            `Hexadécimal vers binaire, chiffre par chiffre : \`${hex(reg, 4)}\` = \`${bits.slice(0, 4)} ${bits.slice(4, 8)} ${bits.slice(8, 12)} ${bits.slice(12)}\`.`,
            `Bits ${msb} à ${lsb} (en comptant depuis 0 à droite) : \`${bits.slice(15 - msb, 16 - lsb)}\`.`,
            `C’est exactement \`(REG >> ${lsb}) & 0x${hex((1 << width) - 1, 1)}\` (masque \`${'1'.repeat(width)}\`).`,
            `Valeur : \`${value.toString(2).padStart(width, '0')}\` = ${value.toString(2).padStart(width, '0').split('').map((b, i) => (b === '1' ? 2 ** (width - 1 - i) : 0)).filter(Boolean).join(' + ') || '0'} = ${value}.`,
          ],
          String(value),
        ),
      )
    },
  },
  {
    id: 'se-ticks',
    subject: 'se',
    chapter: 'freertos',
    title: 'Millisecondes et ticks',
    description: 'Convertir une durée en ticks selon configTICK_RATE_HZ.',
    make: (rand) => {
      const hz = pick(rand, [100, 250, 500, 1000])
      const periodMs = 1000 / hz
      const ticks = randInt(rand, 2, 60) * (hz === 1000 ? 5 : 1)
      const ms = ticks * periodMs
      return num(
        `Avec \`configTICK_RATE_HZ = ${hz}\`, combien de ticks représente \`pdMS_TO_TICKS(${ms})\` ?`,
        ticks,
        steps(
          'Un tick dure $1000 / \\text{configTICK\\_RATE\\_HZ}$ ms ; `pdMS_TO_TICKS(ms)` divise la durée par cette période.',
          [`Durée d’un tick : $1000 / ${hz} = ${periodMs}$ ms.`, `Nombre de ticks : $${ms} / ${periodMs} = ${ticks}$.`],
          `${ticks} ticks`,
        ),
      )
    },
  },
  {
    id: 'se-periode-delay',
    subject: 'se',
    chapter: 'freertos',
    title: 'vTaskDelay ou vTaskDelayUntil',
    description: 'Calculer la période réelle d’une tâche périodique selon la fonction de délai.',
    make: (rand) => {
      const work = randInt(rand, 2, 40) * 5
      const delay = pick(rand, [100, 200, 250, 500, 1000])
      const until = rand() < 0.5
      const fn = until ? `vTaskDelayUntil(&dernier, pdMS_TO_TICKS(${delay}))` : `vTaskDelay(pdMS_TO_TICKS(${delay}))`
      const period = until ? delay : work + delay
      return num(
        `Une tâche exécute un travail de **${work} ms** puis appelle \`${fn}\`, en boucle (elle n’est jamais préemptée). Quelle est sa période réelle, en ms ?`,
        period,
        until
          ? steps(
              '`vTaskDelayUntil` attend jusqu’à un instant **absolu** : l’instant du réveil précédent + la période. Le temps de travail est donc « absorbé » dans la période.',
              [`Réveil à $t$, travail jusqu’à $t + ${work}$ ms.`, `Prochain réveil fixé à $t + ${delay}$ ms, quel que soit le travail (tant qu’il dure moins de ${delay} ms).`],
              `${delay} ms`,
            )
          : steps(
              '`vTaskDelay` attend une durée **relative** à partir de l’appel : le temps de travail s’ajoute au délai.',
              [`Réveil à $t$, travail jusqu’à $t + ${work}$ ms.`, `Appel de \`vTaskDelay\` : on attend encore ${delay} ms, prochain réveil à $t + ${work} + ${delay} = t + ${period}$ ms.`, 'La période dépend donc du travail : la tâche dérive (c’est pourquoi on utilise vTaskDelayUntil pour une tâche périodique).'],
              `${period} ms`,
            ),
      )
    },
  },
  {
    id: 'se-uart',
    subject: 'se',
    chapter: 'electronique',
    title: 'Durée d’une transmission UART',
    description: 'Temps de transmission de N octets en 8N1 à une vitesse donnée.',
    make: (rand) => {
      const baud = pick(rand, [9600, 19200, 38400, 57600, 115200])
      const bytes = pick(rand, [10, 16, 32, 64, 100, 128, 256])
      const ms = (bytes * 10 * 1000) / baud
      const rounded = Math.round(ms * 100) / 100
      return num(
        `Combien de temps (en ms) faut-il pour envoyer **${bytes} octets** sur une liaison UART **${baud} 8N1** ?`,
        rounded,
        steps(
          'En 8N1, chaque octet est encadré : 1 bit de start + 8 bits de données + 1 bit de stop = 10 bits. La vitesse en bauds donne des bits par seconde.',
          [`Bits à envoyer : $${bytes} \\times 10 = ${bytes * 10}$.`, `Durée : $${bytes * 10} / ${baud}$ s $= ${String((bytes * 10) / baud)}$ s.`, `En millisecondes : $\\times 1000 \\approx ${rounded}$ ms.`],
          `${rounded} ms`,
        ),
        Math.max(0.05, rounded * 0.02),
      )
    },
  },
  {
    id: 'se-adc',
    subject: 'se',
    chapter: 'peripheriques',
    title: 'Conversion analogique-numérique',
    description: 'Quantum d’un ADC ou tension correspondant à un code lu.',
    make: (rand) => {
      const n = pick(rand, [8, 10, 12])
      const vref = pick(rand, [3.3, 5])
      const levels = 2 ** n
      const qMv = (vref * 1000) / levels
      if (rand() < 0.4) {
        const q = Math.round(qMv * 1000) / 1000
        return num(
          `Quel est le quantum (en mV) d’un ADC **${n} bits** de tension de référence **${vref} V** ?`,
          q,
          steps(
            'Un ADC de $n$ bits découpe la plage $[0, V_{ref}]$ en $2^n$ niveaux : le quantum (plus petite variation mesurable) vaut $V_{ref} / 2^n$.',
            [`Nombre de niveaux : $2^{${n}} = ${levels}$.`, `$V_{ref}$ en mV : ${vref * 1000}.`, `Quantum : $${vref * 1000} / ${levels} \\approx ${q}$ mV.`],
            `${q} mV`,
          ),
          q * 0.02,
        )
      }
      const code = randInt(rand, 1, levels - 1)
      const v = Math.round((code * vref * 1000) / levels) / 1000
      return num(
        `Un ADC **${n} bits** (référence **${vref} V**) renvoie le code **${code}**. Quelle tension approximative (en volts) est mesurée ?`,
        v,
        steps(
          'Chaque code correspond à un multiple du quantum : $V \\approx \\text{code} \\times V_{ref} / 2^n$.',
          [`Quantum : $${vref} / 2^{${n}} = ${vref} / ${levels} \\approx ${Math.round(qMv * 100) / 100}$ mV.`, `Tension : $${code} \\times ${Math.round(qMv * 1000) / 1000}$ mV $\\approx ${v}$ V.`, `La mesure n’est connue qu’à un quantum près.`],
          `≈ ${v} V`,
        ),
        Math.max(vref / levels, 0.005) * 1.5,
      )
    },
  },
  {
    id: 'se-pwm',
    subject: 'se',
    chapter: 'peripheriques',
    title: 'Rapport cyclique d’un PWM',
    description: 'Rapport cyclique et tension moyenne d’un signal PWM.',
    make: (rand) => {
      const period = pick(rand, [1, 2, 4, 5, 10, 20])
      const high = Math.round(period * pick(rand, [0.1, 0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]) * 100) / 100
      const vcc = pick(rand, [3.3, 5])
      const duty = high / period
      if (rand() < 0.5) {
        const pct = Math.round(duty * 1000) / 10
        return num(
          `Un signal PWM a une période de **${period} ms** et reste à l’état haut **${high} ms** par période. Quel est son rapport cyclique, en % ?`,
          pct,
          steps('Le rapport cyclique est la part de la période pendant laquelle le signal est à l’état haut : $\\alpha = t_{haut} / T$.', [`$\\alpha = ${high} / ${period} = ${Math.round(duty * 1000) / 1000}$.`, `En pourcentage : $\\times 100 = ${pct}$ %.`], `${pct} %`),
          0.5,
        )
      }
      const avg = Math.round(duty * vcc * 1000) / 1000
      return num(
        `Un PWM en **${vcc} V** reste à l’état haut **${high} ms** sur une période de **${period} ms**. Quelle est la tension moyenne (en volts) ?`,
        avg,
        steps(
          'La tension moyenne d’un PWM vaut le rapport cyclique multiplié par la tension de l’état haut : $\\bar V = \\alpha \\times V_{cc}$.',
          [`Rapport cyclique : $\\alpha = ${high} / ${period} = ${Math.round(duty * 1000) / 1000}$.`, `Tension moyenne : $${Math.round(duty * 1000) / 1000} \\times ${vcc} = ${avg}$ V.`],
          `${avg} V`,
        ),
        0.02,
      )
    },
  },
  {
    id: 'se-timer',
    subject: 'se',
    chapter: 'peripheriques',
    title: 'Période d’un timer matériel',
    description: 'Période d’interruption d’un timer à partir de l’horloge, du diviseur et de l’alarme.',
    make: (rand) => {
      const clockMhz = pick(rand, [16, 40, 80])
      const divider = pick(rand, [clockMhz, clockMhz * 10, clockMhz * 100])
      const tickUs = divider / clockMhz
      const periodMs = pick(rand, [1, 10, 50, 100, 250, 500, 1000])
      const alarm = (periodMs * 1000) / tickUs
      if (rand() < 0.5)
        return num(
          `Un timer reçoit une horloge de **${clockMhz} MHz** avec un diviseur de **${divider}**. L’alarme est réglée à **${alarm}**. Quelle est la période d’interruption, en ms ?`,
          periodMs,
          steps(
            'Le diviseur ralentit l’horloge : le compteur avance d’un pas toutes les « diviseur / fréquence » ; l’interruption arrive quand il atteint l’alarme.',
            [`Durée d’un pas : $${divider} / ${clockMhz}\\text{ MHz} = ${tickUs}$ µs.`, `Durée jusqu’à l’alarme : $${alarm} \\times ${tickUs} = ${alarm * tickUs}$ µs.`, `En ms : $${alarm * tickUs} / 1000 = ${periodMs}$ ms.`],
            `${periodMs} ms`,
          ),
        )
      return num(
        `Horloge **${clockMhz} MHz**, diviseur **${divider}**. Quelle valeur d’alarme donne une interruption toutes les **${periodMs} ms** ?`,
        alarm,
        steps(
          'On cherche combien de pas du compteur tiennent dans la période voulue.',
          [`Durée d’un pas : $${divider} / ${clockMhz}\\text{ MHz} = ${tickUs}$ µs.`, `Période en µs : $${periodMs} \\text{ ms} = ${periodMs * 1000}$ µs.`, `Alarme : $${periodMs * 1000} / ${tickUs} = ${alarm}$ pas.`],
          String(alarm),
        ),
      )
    },
  },
  {
    id: 'se-echantillonnage',
    subject: 'se',
    chapter: 'programmation',
    title: 'Fréquence d’échantillonnage',
    description: 'Fréquence minimale de lecture d’un capteur pour ne pas rater un pic.',
    make: (rand) => {
      if (rand() < 0.5) {
        const d = pick(rand, [10, 20, 40, 50, 100, 200, 250, 500])
        const f = 2000 / d
        return num(
          `Un capteur PIR produit un pic d’une durée de **${d} ms**. Quelle fréquence minimale de lecture (en Hz) faut-il pour être sûr de le voir ?`,
          f,
          steps(
            'Pour ne jamais rater un pic de durée $d$, il faut au moins deux lectures pendant sa durée : lire toutes les $d/2$.',
            [`Intervalle maximal entre deux lectures : $${d} / 2 = ${d / 2}$ ms.`, `Fréquence : $1 / ${d / 2}\\text{ ms} = 1000 / ${d / 2} = ${f}$ Hz.`],
            `${f} Hz`,
          ),
        )
      }
      const fmax = pick(rand, [1, 2, 4, 5, 10, 20])
      return num(
        `Un signal contient des fréquences jusqu’à **${fmax} kHz**. Quelle est la fréquence d’échantillonnage minimale (en kHz) selon Nyquist-Shannon ?`,
        2 * fmax,
        steps('Théorème de Nyquist-Shannon : pour reconstruire un signal, il faut l’échantillonner à plus de deux fois sa plus haute fréquence.', [`Fréquence maximale : ${fmax} kHz.`, `$2 \\times ${fmax} = ${2 * fmax}$ kHz (en pratique on prend un peu plus).`], `${2 * fmax} kHz`),
      )
    },
  },
  {
    id: 'se-endianness',
    subject: 'se',
    chapter: 'intro',
    title: 'Endianness',
    description: 'Retrouver l’octet rangé à une adresse donnée en little- ou big-endian.',
    make: (rand) => {
      const bytes = [randInt(rand, 1, 255), randInt(rand, 0, 255), randInt(rand, 0, 255), randInt(rand, 0, 255)]
      const value = bytes.map((b) => hex(b)).join('')
      const little = rand() < 0.6
      const k = randInt(rand, 0, 3)
      const stored = little ? [...bytes].reverse() : bytes
      return hexAnswer(
        `L’entier 32 bits \`0x${value}\` est rangé à partir de l’adresse A en **${little ? 'little' : 'big'}-endian**. Quel octet se trouve à l’adresse **A+${k}** ?`,
        stored[k],
        2,
        steps(
          `En ${little ? 'little-endian, l’octet de **poids faible**' : 'big-endian, l’octet de **poids fort**'} est rangé à l’adresse la plus basse.`,
          [
            `Octets de \`0x${value}\`, du poids fort au poids faible : ${bytes.map((b) => `\`${hex(b)}\``).join(', ')}.`,
            `Rangement : ${stored.map((b, i) => `A+${i} = \`${hex(b)}\``).join(', ')}.`,
          ],
          `\`0x${hex(stored[k])}\``,
        ),
      )
    },
  },
  {
    id: 'se-pc-relatif',
    subject: 'se',
    chapter: 'arm',
    title: 'Adressage relatif au PC (ARM)',
    description: 'Calculer le décalage d’un LDR relatif au PC ou l’adresse visée.',
    make: (rand) => {
      const instr = randInt(rand, 0, 64) * 4 + pick(rand, [0, 0x8000, 0x1000])
      const offset = randInt(rand, 1, 60) * 4
      const target = instr + 8 + offset
      if (rand() < 0.5)
        return num(
          `Une instruction \`LDR r0, [pc, #off]\` est à l’adresse \`0x${hex(instr, 4)}\` et charge une donnée située à \`0x${hex(target, 4)}\`. Que vaut \`off\` (en décimal) ?`,
          offset,
          steps(
            'Sur ARM (pipeline à 3 étages), quand une instruction s’exécute, PC vaut déjà son adresse + 8. L’offset se mesure à partir de cette valeur.',
            [`PC à l’exécution : \`0x${hex(instr, 4)}\` + 8 = \`0x${hex(instr + 8, 4)}\`.`, `Offset : \`0x${hex(target, 4)}\` − \`0x${hex(instr + 8, 4)}\` = $${target} - ${instr + 8} = ${offset}$.`],
            String(offset),
          ),
        )
      return hexAnswer(
        `L’instruction \`LDR r0, [pc, #${offset}]\` est à l’adresse \`0x${hex(instr, 4)}\`. À quelle adresse se trouve la donnée chargée ?`,
        target,
        4,
        steps(
          'Sur ARM, PC vaut l’adresse de l’instruction **+ 8** (deux instructions d’avance dans le pipeline) ; la donnée est à PC + offset.',
          [`PC : \`0x${hex(instr, 4)}\` + 8 = \`0x${hex(instr + 8, 4)}\`.`, `Offset ${offset} = \`0x${hex(offset)}\`.`, `Adresse : \`0x${hex(instr + 8, 4)}\` + \`0x${hex(offset)}\` = \`0x${hex(target, 4)}\`.`],
          `\`0x${hex(target, 4)}\``,
        ),
      )
    },
  },
  {
    id: 'se-memory-map',
    subject: 'se',
    chapter: 'baremetal',
    title: 'Adresse d’un registre de périphérique',
    description: 'Adresse absolue = base du bloc + offset du registre CSR.',
    make: (rand) => {
      const base = pick(rand, [0x101f1000, 0x40000000, 0x3ff40000, 0x2000, 0x50000000])
      const regs: [string, number][] = [['DR', 0x00], ['RSRECR', 0x04], ['FR', 0x18], ['IBRD', 0x24], ['FBRD', 0x28], ['LCRH', 0x2c], ['CR', 0x30]]
      const [name, offset] = pick(rand, regs)
      const digits = base > 0xffff ? 8 : 4
      return hexAnswer(
        `Une UART est placée à l’adresse de base \`0x${hex(base, digits)}\`. Son registre **${name}** est à l’offset \`0x${hex(offset)}\`. À quelle adresse le logiciel accède-t-il à ce registre ?`,
        base + offset,
        digits,
        steps(
          'Les registres d’un périphérique sont rangés à des offsets fixes à partir de l’adresse de base du bloc : adresse = base + offset.',
          [`Base : \`0x${hex(base, digits)}\` ; offset de ${name} : \`0x${hex(offset)}\`.`, `Addition en hexadécimal sur les derniers chiffres : \`…${hex(base & 0xff)}\` + \`${hex(offset)}\` = \`…${hex((base + offset) & 0xff)}\`.`],
          `\`0x${hex(base + offset, digits)}\``,
        ),
      )
    },
  },
  {
    id: 'se-i2c',
    subject: 'se',
    chapter: 'peripheriques',
    title: 'Octet d’adresse I2C',
    description: 'Construire l’octet envoyé après le start : adresse 7 bits + bit R/W.',
    make: (rand) => {
      const addr = randInt(rand, 0x08, 0x77)
      const read = rand() < 0.5
      const byte = (addr << 1) | (read ? 1 : 0)
      return hexAnswer(
        `Un maître I2C veut **${read ? 'lire' : 'écrire'}** dans l’esclave d’adresse 7 bits \`0x${hex(addr)}\`. Quel octet envoie-t-il juste après le start ? (en hexadécimal)`,
        byte,
        2,
        steps(
          'Après le start, le maître envoie un octet : les 7 bits d’adresse en tête, puis le bit R/W (1 = lecture, 0 = écriture) en dernier.',
          [
            `Adresse 7 bits : \`0x${hex(addr)}\` = \`${addr.toString(2).padStart(7, '0')}\`.`,
            `Décalage d’un cran à gauche pour libérer le dernier bit : \`${bin8(addr << 1)}\`.`,
            `Bit R/W = ${read ? 1 : 0} (${read ? 'lecture' : 'écriture'}) : \`${bin8(byte)}\` = \`0x${hex(byte)}\`.`,
          ],
          `\`0x${hex(byte)}\``,
        ),
      )
    },
  },
]

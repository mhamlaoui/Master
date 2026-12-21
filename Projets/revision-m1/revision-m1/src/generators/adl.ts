/**
 * Générateurs d'exercices — Projet ADL (plateforme DevSecOps firmware).
 * Catégorie STRIDE d'une menace, niveau de risque, option de durcissement,
 * étape du pipeline qui détecte un problème, débordement d'entier non signé.
 */
import type { Generator, Question } from '@/lib/types'
import { pick, randInt, shuffle } from '@/lib/random'
import { steps } from './explain'

/** Construit un QCM à partir de la bonne réponse et de ses distracteurs (mélangés) */
function qcm(chapter: string, q: string, correct: string, others: string[], explain: string, rand: () => number): Question {
  const choices = shuffle([correct, ...others], rand)
  return {
    id: '', subject: 'adl', chapter, level: 2, type: 'mcq',
    q, choices, answer: [choices.indexOf(correct)], explain,
  }
}

// Menaces concrètes sur un objet IoT, rangées par lettre STRIDE
const STRIDE = [
  { cat: 'S — Spoofing (usurpation)', prop: 'authentification', ex: ['un faux serveur MQTT se fait passer pour le broker officiel', 'un attaquant envoie une mise à jour en se présentant comme le serveur OTA', 'un appareil cloné se connecte avec l’identité d’un capteur légitime'] },
  { cat: 'T — Tampering (altération)', prop: 'intégrité', ex: ['le firmware est modifié dans la flash par le port série', 'une mesure de température est modifiée en transit', 'l’image de mise à jour est altérée sur le serveur de téléchargement'] },
  { cat: 'R — Repudiation (répudiation)', prop: 'traçabilité', ex: ['personne ne peut dire quel membre de l’équipe a signé la version 1.4', 'un administrateur nie avoir désactivé une quality gate', 'aucun journal ne garde trace des demandes de signature'] },
  { cat: 'I — Information disclosure (fuite)', prop: 'confidentialité', ex: ['le mot de passe Wi-Fi est lisible en clair dans la flash', 'une clé d’API apparaît dans le binaire avec `strings`', 'les mesures sont envoyées en MQTT sans TLS'] },
  { cat: 'D — Denial of service', prop: 'disponibilité', ex: ['une trame malformée fait planter le parseur et redémarrer l’objet en boucle', 'un flot de requêtes sature le broker', 'une mise à jour interrompue laisse l’objet sans firmware utilisable'] },
  { cat: 'E — Elevation of privilege', prop: 'autorisation', ex: ['un débordement de tampon permet d’exécuter du code arbitraire', 'un utilisateur de l’interface web obtient un shell root', 'une ancienne version vulnérable est réinstallée pour exploiter une faille corrigée'] },
]

// Options de compilation et leur effet
const HARDENING = [
  { opt: '-fstack-protector-strong', eff: 'place un canari avant l’adresse de retour pour détecter un débordement de pile' },
  { opt: '-D_FORTIFY_SOURCE=3', eff: 'vérifie à l’exécution la taille des copies (memcpy, strcpy…)' },
  { opt: '-fPIE -pie', eff: 'produit un exécutable relogeable pour rendre l’ASLR efficace' },
  { opt: '-Wl,-z,relro,-z,now', eff: 'met la table des adresses de fonctions (GOT) en lecture seule' },
  { opt: '-Wl,-z,noexecstack', eff: 'rend la pile non exécutable (NX)' },
  { opt: '-Werror', eff: 'transforme chaque avertissement du compilateur en erreur bloquante' },
  { opt: '-ffunction-sections -Wl,--gc-sections', eff: 'retire le code mort du binaire pour réduire la surface d’attaque' },
]

// Problème détecté → étape du pipeline (et outil) qui le détecte
const STAGES = [
  { pb: 'un jeton d’API a été commité dans `config.h`', st: 'Détection de secrets (gitleaks)' },
  { pb: 'le code utilise `sprintf` sans limite de taille', st: 'Analyse statique (cppcheck, Semgrep)' },
  { pb: 'la bibliothèque mbedTLS utilisée a une CVE critique connue', st: 'SBOM + analyse des dépendances (syft, grype)' },
  { pb: 'le binaire final n’a pas de canari de pile malgré les options', st: 'Vérification du binaire (checksec)' },
  { pb: 'le parseur de trames plante sur une entrée de 3 octets', st: 'Audit dynamique (fuzzing libFuzzer + ASan)' },
  { pb: 'deux runners produisent des binaires différents à partir du même commit', st: 'Contrôle de reproductibilité (comparaison des builds)' },
]

export const adlGenerators: Generator[] = [
  {
    id: 'adl-stride',
    subject: 'adl',
    chapter: 'menaces',
    title: 'Catégorie STRIDE',
    description: 'Classer une menace concrète sur un objet IoT dans la bonne lettre de STRIDE.',
    make: (rand) => {
      const bonne = pick(rand, STRIDE)
      const autres = shuffle(STRIDE.filter((s) => s !== bonne), rand).slice(0, 3).map((s) => s.cat)
      const exemple = pick(rand, bonne.ex)
      return qcm('menaces',
        `Menace : ${exemple}. Dans quelle catégorie STRIDE la ranger ?`,
        bonne.cat, autres,
        steps(
          'Chaque lettre de STRIDE attaque une propriété de sécurité : S authentification, T intégrité, R traçabilité, I confidentialité, D disponibilité, E autorisation. On se demande quelle propriété la menace casse.',
          [`Ce qui se passe : ${exemple} ; la propriété perdue est **${bonne.prop}**.`, `La lettre qui protège cette propriété : ${bonne.cat}.`],
          bonne.cat,
        ), rand)
    },
  },
  {
    id: 'adl-risque',
    subject: 'adl',
    chapter: 'menaces',
    title: 'Niveau de risque',
    description: 'Lire la matrice probabilité × impact (1 = faible, 2 = moyen, 3 = fort).',
    make: (rand) => {
      const p = randInt(rand, 1, 3)
      const i = randInt(rand, 1, 3)
      const score = p * i
      // Même découpage que la matrice du cours : 1–2 faible, 3–4 moyen, 6 élevé, 9 critique
      const niveau = score <= 2 ? 'Faible' : score <= 4 ? 'Moyen' : score <= 6 ? 'Élevé' : 'Critique'
      const mots = ['', 'faible', 'moyenne', 'forte']
      const motsI = ['', 'faible', 'moyen', 'fort']
      return {
        id: '', subject: 'adl', chapter: 'menaces', level: 1, type: 'mcq',
        q: `Une menace a une probabilité **${mots[p]}** (${p}) et un impact **${motsI[i]}** (${i}). Quel est son niveau de risque ?`,
        choices: ['Faible', 'Moyen', 'Élevé', 'Critique'],
        answer: [['Faible', 'Moyen', 'Élevé', 'Critique'].indexOf(niveau)],
        ordered: true,
        explain: steps(
          'Risque = probabilité × impact, chacun de 1 (faible) à 3 (fort). Lecture de la matrice : 1–2 faible, 3–4 moyen, 6 élevé, 9 critique.',
          [`Probabilité ${p}, impact ${i}.`, `Risque : $${p} \\times ${i} = ${score}$.`, `${score} tombe dans la case « ${niveau} ».`],
          niveau,
        ),
      }
    },
  },
  {
    id: 'adl-durcissement',
    subject: 'adl',
    chapter: 'pipeline',
    title: 'Option de durcissement',
    description: 'Associer une option de compilation ou d’édition de liens à son effet.',
    make: (rand) => {
      const bonne = pick(rand, HARDENING)
      const autres = shuffle(HARDENING.filter((h) => h !== bonne), rand).slice(0, 3)
      if (rand() < 0.5) {
        return qcm('pipeline', `Quel est l’effet de l’option \`${bonne.opt}\` ?`,
          bonne.eff, autres.map((h) => h.eff), steps(
            'Chaque option de durcissement bloque une technique d’attaque précise ; il faut connaître le couple option ↔ protection.',
            [`\`${bonne.opt}\` ${bonne.eff}.`, `Les autres réponses décrivent ${autres.map((h) => `\`${h.opt}\``).join(', ')}.`],
            bonne.eff,
          ), rand)
      }
      return qcm('pipeline', `Quelle option ${bonne.eff} ?`,
        `\`${bonne.opt}\``, autres.map((h) => `\`${h.opt}\``), steps(
          'Chaque option de durcissement bloque une technique d’attaque précise ; il faut connaître le couple option ↔ protection.',
          [`\`${bonne.opt}\` ${bonne.eff}.`, ...autres.map((h) => `\`${h.opt}\` ${h.eff}.`)],
          `\`${bonne.opt}\``,
        ), rand)
    },
  },
  {
    id: 'adl-etape',
    subject: 'adl',
    chapter: 'pipeline',
    title: 'Quelle étape le détecte ?',
    description: 'Retrouver l’étape du pipeline (et l’outil) qui bloque un problème donné.',
    make: (rand) => {
      const bonne = pick(rand, STAGES)
      const autres = shuffle(STAGES.filter((s) => s !== bonne), rand).slice(0, 3).map((s) => s.st)
      return qcm('pipeline', `Dans le pipeline, quelle étape doit bloquer ce problème : ${bonne.pb} ?`,
        bonne.st, autres, steps(
          'Chaque étape du pipeline cherche un type de problème : secrets dans le code, défauts dans le source, dépendances vulnérables, propriétés du binaire, comportement à l’exécution, reproductibilité.',
          [`Le problème (${bonne.pb}) relève de : ${bonne.st}.`, 'Si l’étape trouve le problème, sa quality gate échoue et le pipeline s’arrête avant la signature.'],
          bonne.st,
        ), rand)
    },
  },
  {
    id: 'adl-debordement',
    subject: 'adl',
    chapter: 'scenarios',
    title: 'Débordement d’entier',
    description: 'Calculer la somme de deux longueurs sur 8 ou 16 bits non signés, comme dans le scénario Zephyr.',
    make: (rand) => {
      const bits = pick(rand, [8, 16] as const)
      const mod = 2 ** bits
      // Deux longueurs dont la somme dépasse la capacité du type
      const a = randInt(rand, Math.floor(mod * 0.6), mod - 1)
      const b = randInt(rand, mod - a, Math.min(mod - 1, mod - a + Math.floor(mod / 4)))
      const total = (a + b) % mod
      const type = bits === 8 ? 'uint8_t' : 'uint16_t'
      return {
        id: '', subject: 'adl', chapter: 'scenarios', level: 2, type: 'input',
        q: `\`${type} total = len1 + len2;\` avec \`len1 = ${a}\` et \`len2 = ${b}\`. Que vaut \`total\` ?`,
        accept: [String(total)], numeric: true,
        explain: steps(
          `Un \`${type}\` ne garde que ${bits} bits : tout calcul se fait modulo $2^{${bits}} = ${mod}$ ; ce qui dépasse est perdu sans erreur.`,
          [
            `Somme mathématique : $${a} + ${b} = ${a + b}$.`,
            `${a + b} dépasse la valeur maximale ${mod - 1} : on retire ${mod}, $${a + b} - ${mod} = ${total}$.`,
            `Danger : un test \`total <= sizeof(tampon)\` passe alors que \`len1\` est énorme, et la copie déborde. Il faut tester chaque longueur **avant** l’addition (ou vérifier qu’elle ne déborde pas).`,
          ],
          String(total),
        ),
      }
    },
  },
]

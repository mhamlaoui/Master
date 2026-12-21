/**
 * Registre des générateurs d'exercices (un fichier par matière).
 */
import type { Generator } from '@/lib/types'
import { arGenerators } from './ar'
import { icGenerators } from './ic'
import { ccGenerators } from './cc'
import { apaGenerators } from './apa'
import { paGenerators } from './pa'
import { prGenerators } from './pr'
import { seGenerators } from './se'
import { iaGenerators } from './ia'
import { adjeeGenerators } from './adjee'
import { adlGenerators } from './adl'

export const generators: Generator[] = [...icGenerators, ...ccGenerators, ...apaGenerators, ...arGenerators, ...paGenerators, ...prGenerators, ...seGenerators, ...iaGenerators, ...adjeeGenerators, ...adlGenerators]

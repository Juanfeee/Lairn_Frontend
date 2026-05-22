// Utilidades compartidas para la sección de exámenes.
//
// Contiene helpers reutilizables por tabs de docente y estudiante:
// configuración visual de dificultad, colores de notas y badges.

import { SignalLow, SignalMedium, SignalHigh } from 'lucide-react'

// Configuración visual de dificultad: label, color e icono.
export const dificultadConfig: Record<
  number,
  { label: string; clase: string; icono: typeof SignalLow }
> = {
  1: {
    label: 'Básico',
    clase:
      'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800',
    icono: SignalLow,
  },
  2: {
    label: 'Intermedio',
    clase:
      'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800',
    icono: SignalMedium,
  },
  3: {
    label: 'Avanzado',
    clase:
      'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800',
    icono: SignalHigh,
  },
}

// Devuelve el color de la nota según su valor.
export function colorNota(nota: number): string {
  if (nota >= 4.0) return 'text-emerald-600 dark:text-emerald-400'
  if (nota >= 3.0) return 'text-amber-600 dark:text-amber-400'
  return 'text-red-600 dark:text-red-400'
}

// Devuelve el color de fondo del badge de aprobados.
export function colorAprobados(porcentaje: number): string {
  if (porcentaje >= 80) return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
  if (porcentaje >= 60) return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
  return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
}

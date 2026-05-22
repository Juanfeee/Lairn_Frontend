// Página de análisis para el estudiante.
// Muestra la lista de cursos del estudiante usando CardCurso con stats de avance.
// Al hacer click en un curso, navega a la vista de avance de ese curso.

import { useEffect, useState } from 'react'
import api from '@/services/api'
import { Card, CardContent } from '@/components/ui/card'
import { BookOpen } from 'lucide-react'
import { toast } from 'sonner'
import { CardCursoEstudiante } from '@/components/card-curso-estudiante'
import type { AvanceCurso } from '@/types/analitica'
import type { Examen } from '@/types/examen'

// Modelo de curso tal como lo devuelve el backend.
interface Curso {
  id: number
  nombre: string
  docente: string
  descripcion: string
}

export function PaginaAnaliticaEstudiante() {
  const [cursos, setCursos] = useState<Curso[]>([])
  const [cargando, setCargando] = useState(true)
  const [avances, setAvances] = useState<Map<number, AvanceCurso>>(new Map())
  const [examenesPorCurso, setExamenesPorCurso] = useState<Map<number, Examen[]>>(new Map())

  // Carga los cursos y sus datos enriquecidos al montar el componente.
  useEffect(() => {
    const controlador = new AbortController()

    const cargarDatos = async () => {
      try {
        const { data } = await api.get<Curso[]>('/examenes/mis-cursos/', {
          signal: controlador.signal,
        })
        setCursos(data)

        if (controlador.signal.aborted) return

        // Cargar analytics y exámenes por curso en paralelo.
        const nuevosAvances = new Map<number, AvanceCurso>()
        const nuevosExamenes = new Map<number, Examen[]>()

        const promesas = data.map(async (curso) => {
          const [resAvance, resExamenes] = await Promise.allSettled([
            api.get<AvanceCurso>(`/analitica/mi-avance/curso/${curso.id}/`, {
              signal: controlador.signal,
            }),
            api.get<Examen[]>(`/examenes/mis-cursos/${curso.id}/examenes/`, {
              signal: controlador.signal,
            }),
          ])

          if (resAvance.status === 'fulfilled') {
            nuevosAvances.set(curso.id, resAvance.value.data)
          }
          if (resExamenes.status === 'fulfilled') {
            nuevosExamenes.set(curso.id, resExamenes.value.data)
          }
        })

        await Promise.allSettled(promesas)

        if (!controlador.signal.aborted) {
          setAvances(nuevosAvances)
          setExamenesPorCurso(nuevosExamenes)
        }
      } catch {
        if (!controlador.signal.aborted) {
          toast.error('No se pudieron cargar los cursos')
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargarDatos()
    return () => controlador.abort()
  }, [])

  // Estado de carga: skeleton cards.
  if (cargando) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-2">
          <div className="h-7 w-40 rounded bg-muted" />
          <div className="h-4 w-56 rounded bg-muted" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <div className="h-24 animate-pulse bg-muted" />
              <CardContent className="p-5 space-y-3">
                <div className="animate-pulse space-y-2">
                  <div className="h-5 w-32 rounded bg-muted" />
                  <div className="h-3 w-20 rounded bg-muted" />
                </div>
                <div className="h-4 w-full rounded bg-muted animate-pulse" />
                <div className="h-2 w-full rounded bg-muted animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">Mi Análisis</h2>
        <p className="text-muted-foreground">
          Selecciona un curso para ver tu progreso
        </p>
      </div>

      {/* Estado vacío */}
      {cursos.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
          <BookOpen className="h-10 w-10 text-muted-foreground/50" />
          <p className="mt-3 text-sm font-medium text-muted-foreground">
            No estás inscrito en ningún curso
          </p>
        </div>
      )}

      {/* Grid de cards de cursos */}
      {cursos.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cursos.map((curso) => {
            const avance = avances.get(curso.id)
            const examenes = examenesPorCurso.get(curso.id) ?? []

            return (
              <CardCursoEstudiante
                key={curso.id}
                id={curso.id}
                nombre={curso.nombre}
                descripcion={curso.descripcion}
                docente={curso.docente}
                examenesRendidos={avance?.total_examenes_presentados ?? 0}
                totalExamenes={examenes.length}
                notaPromedio={avance?.nota_promedio}
                rutaBase="/analitica/curso"
              />
            )
          })}
        </div>
      )}
    </div>
  )
}

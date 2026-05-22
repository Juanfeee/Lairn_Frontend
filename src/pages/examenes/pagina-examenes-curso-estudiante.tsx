// Exámenes de un curso específico para el Estudiante.
//
// Muestra un header con gradiente del curso, stats globales (exámenes rendidos,
// promedio, mejor nota, último examen), y tabs para alternar entre exámenes,
// resumen y detalle de intentos.
//
// Cada tab es un componente separado en ./componentes/ para mejor legibilidad.
// Los datos se cargan aquí y se pasan como props a cada tab.
//
// Obtiene datos en paralelo de:
//   - /examenes/mis-cursos/{curso_id}/examenes/
//   - /analitica/mi-avance/curso/{curso_id}/
//   - /analitica/mi-conocimiento/curso/{curso_id}/

import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useExamenesCurso } from '@/hooks/use-examenes-curso'
import api from '@/services/api'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { EncabezadoGradiente } from '@/components/encabezado-gradiente'
import { TabExamenesEstudiante } from './componentes/tab-examenes-estudiante'
import { TabResumenEstudiante } from './componentes/tab-resumen-estudiante'
import { TabIntentoEstudiante } from './componentes/tab-intento-estudiante'
import {
  FileText,
  Loader2,
  ClipboardCheck,
  TrendingUp,
  Award,
  Calendar,
  BarChart3,
  Hash,
} from 'lucide-react'
import type { MiConocimiento } from '@/types/analitica'

// Formatea una fecha ISO a formato legible.
function formatearFecha(fecha: string | null): string {
  if (!fecha) return '—'
  return new Date(fecha).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// Devuelve el color de la nota según su valor.
function colorNota(nota: number): string {
  if (nota >= 4.0) return 'text-emerald-600 dark:text-emerald-400'
  if (nota >= 3.0) return 'text-amber-600 dark:text-amber-400'
  return 'text-red-600 dark:text-red-400'
}

export function PaginaExamenesCursoEstudiante() {
  const { id } = useParams<{ id: string }>()
  const { examenes, avance, estadoPorExamen, stats, cursoNombre, cargando, error } =
    useExamenesCurso(id)

  // Estado de conocimiento (analítica detallada).
  const [conocimiento, setConocimiento] = useState<MiConocimiento | null>(null)
  const [cargandoConocimiento, setCargandoConocimiento] = useState(true)

  // Carga el conocimiento del estudiante al montar el componente.
  useEffect(() => {
    if (!id) return

    const controlador = new AbortController()

    const cargarConocimiento = async () => {
      try {
        const { data } = await api.get<MiConocimiento>(
          `/analitica/mi-conocimiento/curso/${id}/`,
          { signal: controlador.signal }
        )
        setConocimiento(data)
      } catch {
        // Si falla la analítica, se muestra sin datos.
      } finally {
        if (!controlador.signal.aborted) {
          setCargandoConocimiento(false)
        }
      }
    }

    cargarConocimiento()
    return () => controlador.abort()
  }, [id])

  // Curso no encontrado en la URL.
  if (!id) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-3">
        <FileText className="h-10 w-10 text-muted-foreground/50" />
        <p className="text-sm font-medium text-muted-foreground">
          Curso no encontrado
        </p>
        <Link
          to="/mis-cursos"
          className="text-sm text-primary hover:underline"
        >
          Volver a mis cursos
        </Link>
      </div>
    )
  }

  // Estado de carga: spinner centrado.
  if (cargando) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // Estado de error.
  if (error) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-3">
        <FileText className="h-10 w-10 text-muted-foreground/50" />
        <p className="text-sm font-medium text-muted-foreground">{error}</p>
        <Link
          to="/mis-cursos"
          className="text-sm text-primary hover:underline"
        >
          Volver a mis cursos
        </Link>
      </div>
    )
  }

  const nombreCurso = cursoNombre || 'Curso'

  return (
    <div className="space-y-6">
      {/* Header con gradiente del curso */}
      <EncabezadoGradiente
        titulo={nombreCurso}
        subtitulo="Exámenes disponibles para rendir"
        volverA="/mis-cursos"
        volverTexto="Volver a mis cursos"
        badgeTexto={
          stats.totalExamenes > 0
            ? `${stats.examenesRendidos}/${stats.totalExamenes} exámenes rendidos`
            : undefined
        }
      />

      {/* Stats del curso */}
      {stats.totalExamenes > 0 && (
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          {/* Exámenes rendidos */}
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <ClipboardCheck className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Rendidos</p>
                <p className="text-lg font-bold">
                  {stats.examenesRendidos}
                  <span className="text-sm font-normal text-muted-foreground">
                    /{stats.totalExamenes}
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Promedio */}
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Promedio</p>
                <p
                  className={`text-lg font-bold ${colorNota(stats.notaPromedio)}`}
                >
                  {stats.examenesRendidos > 0
                    ? stats.notaPromedio.toFixed(2)
                    : '—'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Mejor nota */}
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Award className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Mejor nota</p>
                <p
                  className={`text-lg font-bold ${colorNota(stats.mejorNota)}`}
                >
                  {stats.examenesRendidos > 0
                    ? stats.mejorNota.toFixed(2)
                    : '—'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Último examen */}
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Último examen</p>
                <p className="text-sm font-bold">
                  {formatearFecha(stats.ultimoExamenEn)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs de navegación */}
      <Tabs defaultValue="examenes">
        <TabsList>
          <TabsTrigger value="examenes">
            <FileText className="h-4 w-4" />
            Exámenes
          </TabsTrigger>
          <TabsTrigger value="resumen">
            <BarChart3 className="h-4 w-4" />
            Resumen
          </TabsTrigger>
          <TabsTrigger value="intentos">
            <Hash className="h-4 w-4" />
            Por examen
          </TabsTrigger>
        </TabsList>

        {/* Tab de Exámenes */}
        <TabsContent value="examenes">
          <TabExamenesEstudiante
            examenes={examenes}
            estadoPorExamen={estadoPorExamen}
            cursoId={Number(id)}
          />
        </TabsContent>

        {/* Tab de Resumen */}
        <TabsContent value="resumen">
          {cargandoConocimiento ? (
            <div className="flex h-[40vh] items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : conocimiento ? (
            <TabResumenEstudiante conocimiento={conocimiento} />
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
              <BarChart3 className="h-10 w-10 text-muted-foreground/50" />
              <p className="mt-3 text-sm font-medium text-muted-foreground">
                No hay datos de conocimiento disponibles
              </p>
            </div>
          )}
        </TabsContent>

        {/* Tab de Por examen */}
        <TabsContent value="intentos">
          {avance && avance.resultados.length > 0 ? (
            <TabIntentoEstudiante resultados={avance.resultados} />
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
              <Hash className="h-10 w-10 text-muted-foreground/50" />
              <p className="mt-3 text-sm font-medium text-muted-foreground">
                Aún no has rendido exámenes
              </p>
              <p className="text-xs text-muted-foreground/70">
                Los resultados aparecerán cuando rindas tu primer examen
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

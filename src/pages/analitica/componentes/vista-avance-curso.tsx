// Vista detallada del avance de un estudiante en un curso.
// Contenedor con tabs: "Resumen" (global) y "Por examen" (individual).
// Usa los endpoints:
//   GET /examenes/cursos/                  → nombre del curso
//   GET /analitica/mi-avance/curso/{id}/   → datos de avance

import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '@/services/api'
import { Loader2, BarChart3, FileText } from 'lucide-react'
import { toast } from 'sonner'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { EncabezadoGradiente } from '@/components/encabezado-gradiente'
import { TabResumenCurso } from './tab-resumen-curso'
import { TabExamenIndividual } from './tab-examen-individual'
import type { AvanceCurso, MiConocimiento } from '@/types/analitica'

// Modelo de curso.
interface Curso {
  id: number
  nombre: string
  docente: string
}

export function VistaAvanceCurso() {
  const { cursoId } = useParams<{ cursoId: string }>()

  const [curso, setCurso] = useState<Curso | null>(null)
  const [avance, setAvance] = useState<AvanceCurso | null>(null)
  const [conocimiento, setConocimiento] = useState<MiConocimiento | null>(null)
  const [cargando, setCargando] = useState(true)

  // Carga los datos del curso y su avance.
  useEffect(() => {
    if (!cursoId) return

    const controlador = new AbortController()

    const cargarDatos = async () => {
      setCargando(true)
      try {
        const [resCursos, resAvance, resConocimiento] = await Promise.all([
          api.get<Curso[]>('/examenes/mis-cursos/', { signal: controlador.signal }),
          api.get<AvanceCurso>(`/analitica/mi-avance/curso/${cursoId}/`, {
            signal: controlador.signal,
          }),
          api.get<MiConocimiento>(`/analitica/mi-conocimiento/curso/${cursoId}/`, {
            signal: controlador.signal,
          }),
        ])

        const cursoEncontrado = resCursos.data.find(
          (c) => c.id === Number(cursoId)
        )
        setCurso(cursoEncontrado ?? null)
        setAvance(resAvance.data)
        setConocimiento(resConocimiento.data)
      } catch {
        if (!controlador.signal.aborted) {
          toast.error('No se pudieron cargar los datos del avance')
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargarDatos()
    return () => controlador.abort()
  }, [cursoId])

  // Estado de carga: spinner centrado.
  if (cargando) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // Si no se encontró el avance.
  if (!avance || !conocimiento) {
    return (
      <div className="space-y-4">
        <EncabezadoGradiente
          titulo="Curso"
          subtitulo="No se encontraron datos de avance"
          volverA="/analitica"
          volverTexto="Volver a mi análisis"
        />
      </div>
    )
  }

  const nombreCurso = curso?.nombre ?? avance.curso_nombre ?? 'Curso'

  return (
    <div className="space-y-6">
      {/* Encabezado con gradiente */}
      <EncabezadoGradiente
        titulo={nombreCurso}
        subtitulo="Tu progreso en este curso"
        volverA="/analitica"
        volverTexto="Volver a mi análisis"
      />

      {/* Tabs: Resumen / Por examen */}
      <Tabs defaultValue="resumen">
        <TabsList>
          <TabsTrigger value="resumen">
            <BarChart3 className="h-4 w-4" />
            Resumen
          </TabsTrigger>
          <TabsTrigger value="examen">
            <FileText className="h-4 w-4" />
            Por examen
          </TabsTrigger>
        </TabsList>
        <TabsContent value="resumen">
          <TabResumenCurso conocimiento={conocimiento} />
        </TabsContent>
        <TabsContent value="examen">
          <TabExamenIndividual resultados={avance.resultados} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

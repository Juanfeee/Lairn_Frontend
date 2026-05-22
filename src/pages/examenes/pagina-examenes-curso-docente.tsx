// Exámenes, Estudiantes y Analítica de un curso específico para el Docente.
//
// Muestra un header con gradiente del curso, stats globales (inscritos,
// promedio, total exámenes), y tabs para alternar entre exámenes, estudiantes
// y analítica.
//
// Cada tab es un componente separado en ./componentes/ para mejor legibilidad.
// Los datos se cargan aquí y se pasan como props a cada tab.
//
// Obtiene datos en paralelo de:
//   - /examenes/examenes/ (filtrado por curso)
//   - /analitica/curso/{id}/resumen/
//   - /analitica/curso/{id}/patrones/

import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '@/services/api'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { FileText, Users, TrendingUp, BarChart3, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { EncabezadoGradiente } from '@/components/encabezado-gradiente'
import { TabExamenesDocente } from './componentes/tab-examenes-docente'
import { TabEstudiantesDocente } from './componentes/tab-estudiantes-docente'
import { TabAnaliticaDocente } from './componentes/tab-analitica-docente'
import { colorNota } from './utilidades'
import type { Examen } from '@/types/examen'
import type {
  ResumenCursoDocente,
  PatronesCurso,
} from '@/types/analitica'

export function PaginaExamenesCursoDocente() {
  const { id } = useParams<{ id: string }>()

  // Estado de exámenes.
  const [examenes, setExamenes] = useState<Examen[]>([])
  const [cargandoExamenes, setCargandoExamenes] = useState(true)

  // Estado de resumen (analítica).
  const [resumen, setResumen] = useState<ResumenCursoDocente | null>(null)
  const [cargandoResumen, setCargandoResumen] = useState(true)

  // Estado de patrones (analítica detallada).
  const [patrones, setPatrones] = useState<PatronesCurso | null>(null)
  const [cargandoPatrones, setCargandoPatrones] = useState(true)

  // Carga los exámenes del curso al montar el componente.
  useEffect(() => {
    const cargarExamenes = async () => {
      try {
        const { data } = await api.get<Examen[]>('/examenes/examenes/')
        const examenesDelCurso = data.filter(
          (examen) => examen.curso === Number(id)
        )
        setExamenes(examenesDelCurso)
      } catch {
        toast.error('No se pudieron cargar los exámenes')
      } finally {
        setCargandoExamenes(false)
      }
    }
    cargarExamenes()
  }, [id])

  // Carga el resumen del curso (analítica) al montar el componente.
  useEffect(() => {
    const cargarResumen = async () => {
      try {
        const { data } = await api.get<ResumenCursoDocente>(
          `/analitica/curso/${id}/resumen/`
        )
        setResumen(data)
      } catch {
        // Si falla la analítica, se muestra sin stats.
      } finally {
        setCargandoResumen(false)
      }
    }
    cargarResumen()
  }, [id])

  // Carga los patrones del curso (analítica detallada) al montar el componente.
  useEffect(() => {
    const cargarPatrones = async () => {
      try {
        const { data } = await api.get<PatronesCurso>(
          `/analitica/curso/${id}/patrones/`
        )
        setPatrones(data)
      } catch {
        // Si falla la analítica, se muestra sin stats.
      } finally {
        setCargandoPatrones(false)
      }
    }
    cargarPatrones()
  }, [id])

  // Agrega el examen creado a la lista sin recargar.
  const agregarExamen = (examen: Examen) => {
    setExamenes((prev) => [examen, ...prev])
  }

  // Elimina un estudiante del resumen local.
  const eliminarEstudianteDelResumen = (estudianteId: number) => {
    setResumen((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        total_inscritos: prev.total_inscritos - 1,
        estudiantes: prev.estudiantes.filter(
          (e) => e.estudiante_id !== estudianteId
        ),
      }
    })
  }

  // Estado de carga general: spinner centrado.
  if (cargandoExamenes && cargandoResumen) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const nombreCurso = resumen?.curso || 'Curso'
  const codigoCurso = resumen?.codigo

  return (
    <div className="space-y-6">
      {/* Header con gradiente del curso */}
      <EncabezadoGradiente
        titulo={nombreCurso}
        subtitulo="Gestión de exámenes y estudiantes"
        volverA="/mis-cursos"
        volverTexto="Volver a mis cursos"
        badgeTexto={codigoCurso}
      />

      {/* Stats del curso */}
      {resumen && (
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-3">
          {/* Inscritos */}
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Inscritos</p>
                <p className="text-lg font-bold">{resumen.total_inscritos}</p>
              </div>
            </CardContent>
          </Card>

          {/* Promedio del curso */}
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Promedio curso</p>
                <p
                  className={`text-lg font-bold ${colorNota(resumen.nota_promedio_curso)}`}
                >
                  {resumen.nota_promedio_curso.toFixed(1)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Total exámenes */}
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Exámenes</p>
                <p className="text-lg font-bold">{examenes.length}</p>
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
          <TabsTrigger value="estudiantes">
            <Users className="h-4 w-4" />
            Estudiantes
          </TabsTrigger>
          <TabsTrigger value="analitica">
            <BarChart3 className="h-4 w-4" />
            Analítica
          </TabsTrigger>
        </TabsList>

        {/* Tab de Exámenes */}
        <TabsContent value="examenes">
          <TabExamenesDocente
            examenes={examenes}
            cargandoExamenes={cargandoExamenes}
            cursoId={Number(id)}
            onExamenCreado={agregarExamen}
          />
        </TabsContent>

        {/* Tab de Estudiantes */}
        <TabsContent value="estudiantes">
          <TabEstudiantesDocente
            resumen={resumen}
            cargandoResumen={cargandoResumen}
            cursoId={id!}
            onEstudianteEliminado={eliminarEstudianteDelResumen}
          />
        </TabsContent>

        {/* Tab de Analítica */}
        <TabsContent value="analitica">
          <TabAnaliticaDocente
            resumen={resumen}
            patrones={patrones}
            cargandoPatrones={cargandoPatrones}
            cargandoResumen={cargandoResumen}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

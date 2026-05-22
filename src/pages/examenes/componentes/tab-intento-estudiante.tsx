// Tab de intento individual para el estudiante.
//
// Permite seleccionar un examen y ver el detalle de cada intento.
// Usa el endpoint: GET /api/analitica/mis-resultados/examen/{examen_id}/
// Incluye modo comparación cuando hay 2+ intentos.

import { useState, useMemo } from 'react'
import api from '@/services/api'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import {
  Loader2,
  Target,
  GraduationCap,
  Hash,
  Calendar,
  Check,
  X,
  GitCompareArrows,
} from 'lucide-react'
import { CardStat } from '@/components/card-stat'
import { toast } from 'sonner'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  Label,
} from 'recharts'
import type { Resultado, ResultadosExamen } from '@/types/analitica'
import { VistaCompararIntentos } from '@/pages/analitica/componentes/vista-comparar-intentos'

// Configuración de colores para los gráficos.
const chartConfig = {
  aciertos: { label: 'Aciertos (%)', color: 'var(--chart-2)' },
} satisfies ChartConfig

export function TabIntentoEstudiante({
  resultados,
}: {
  resultados: Resultado[]
}) {
  // Examen seleccionado en el dropdown.
  const [examenSeleccionado, setExamenSeleccionado] = useState<number | null>(
    null
  )
  // Datos del endpoint individual.
  const [datosExamen, setDatosExamen] = useState<ResultadosExamen | null>(null)
  // Intento seleccionado dentro del examen.
  const [intentoIdx, setIntentoIdx] = useState(0)
  // Estado de carga.
  const [cargando, setCargando] = useState(false)
  // Modo comparación.
  const [modoComparar, setModoComparar] = useState(false)
  // Intentos seleccionados para comparar (índices).
  const [intentosComparar, setIntentosComparar] = useState<number[]>([])

  // Exámenes únicos extraídos de los resultados del avance global.
  const examenesUnicos = useMemo(() => {
    const mapa = new Map<number, number>()
    for (const r of resultados) {
      if (!mapa.has(r.examen)) {
        mapa.set(r.examen, r.id)
      }
    }
    return Array.from(mapa.entries()).map(([examenId]) => examenId)
  }, [resultados])

  // Carga los datos de un examen individual.
  const cargarExamen = async (examenId: number) => {
    setExamenSeleccionado(examenId)
    setCargando(true)
    setIntentoIdx(0)
    setModoComparar(false)
    setIntentosComparar([])
    try {
      const { data } = await api.get<ResultadosExamen>(
        `/analitica/mis-resultados/examen/${examenId}/`
      )
      setDatosExamen(data)
    } catch {
      toast.error('No se pudieron cargar los datos del examen')
      setDatosExamen(null)
    } finally {
      setCargando(false)
    }
  }

  // Intento actualmente seleccionado.
  const intentoActual = datosExamen?.resultados[intentoIdx] ?? null

  // --- Datos para gráfico de aciertos por concepto del intento ---
  const datosConceptos = useMemo(() => {
    if (!intentoActual) return []
    const conceptosMap = new Map<
      string,
      { correctas: number; total: number }
    >()
    for (const resp of intentoActual.respuestas) {
      const actual = conceptosMap.get(resp.concepto) ?? {
        correctas: 0,
        total: 0,
      }
      const esCorrecta = !resp.respuesta_incorrecta
      conceptosMap.set(resp.concepto, {
        correctas: actual.correctas + (esCorrecta ? 1 : 0),
        total: actual.total + 1,
      })
    }
    return Array.from(conceptosMap.entries())
      .map(([concepto, datos]) => ({
        concepto:
          concepto.length > 25 ? concepto.slice(0, 25) + '…' : concepto,
        aciertos: Math.round((datos.correctas / datos.total) * 100),
      }))
      .sort((a, b) => b.aciertos - a.aciertos)
      .slice(0, 5)
  }, [intentoActual])

  // --- Datos para gráfico de dificultad vs acierto del intento ---
  const datosDificultad = useMemo(() => {
    if (!intentoActual) return []
    const dificultadMap = new Map<
      number,
      { correctas: number; total: number }
    >()
    for (const resp of intentoActual.respuestas) {
      const actual = dificultadMap.get(resp.dificultad) ?? {
        correctas: 0,
        total: 0,
      }
      const esCorrecta = !resp.respuesta_incorrecta
      dificultadMap.set(resp.dificultad, {
        correctas: actual.correctas + (esCorrecta ? 1 : 0),
        total: actual.total + 1,
      })
    }
    return [1, 2, 3].map((d) => {
      const datos = dificultadMap.get(d)
      return {
        dificultad:
          d === 1 ? 'Básico' : d === 2 ? 'Intermedio' : 'Avanzado',
        aciertos: datos
          ? Math.round((datos.correctas / datos.total) * 100)
          : 0,
      }
    })
  }, [intentoActual])

  return (
    <div className="space-y-6">
      {/* Selector de examen */}
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium text-muted-foreground">
          Examen:
        </label>
        <div className="flex flex-wrap gap-2">
          {examenesUnicos.map((examenId) => (
            <button
              key={examenId}
              onClick={() => cargarExamen(examenId)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                examenSeleccionado === examenId
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              Examen #{examenId}
            </button>
          ))}
        </div>
      </div>

      {/* Estado de carga */}
      {cargando && (
        <div className="flex h-[40vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Sin examen seleccionado */}
      {!examenSeleccionado && !cargando && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
          <Hash className="h-10 w-10 text-muted-foreground/50" />
          <p className="mt-3 text-sm font-medium text-muted-foreground">
            Selecciona un examen para ver tus resultados
          </p>
        </div>
      )}

      {/* Contenido del examen seleccionado */}
      {datosExamen && !cargando && (
        <>
          {/* Cards de resumen del examen */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <CardStat
              titulo="Título"
              valor={datosExamen.examen_titulo}
              icono={Hash}
              variante="primary"
            />

            <CardStat
              titulo="Intentos"
              valor={datosExamen.total_intentos}
              icono={GraduationCap}
            />

            <CardStat
              titulo="Puntaje promedio"
              valor={`${datosExamen.puntaje_promedio}%`}
              icono={Target}
              variante="primary"
            />

            <CardStat
              titulo="Nota promedio"
              valor={datosExamen.nota_promedio}
              icono={GraduationCap}
            />
          </div>

          {/* Selector de intento y botón comparar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-sm font-medium text-muted-foreground">
                Intento:
              </label>
              <div className="flex flex-wrap gap-2">
                {datosExamen.resultados.map((r, i) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      if (modoComparar) {
                        setIntentosComparar((prev) =>
                          prev.includes(i)
                            ? prev.filter((x) => x !== i)
                            : [...prev, i]
                        )
                      } else {
                        setIntentoIdx(i)
                      }
                    }}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                      modoComparar
                        ? intentosComparar.includes(i)
                          ? 'bg-primary text-primary-foreground shadow-md'
                          : 'bg-muted text-muted-foreground hover:text-foreground'
                        : intentoIdx === i
                          ? 'bg-primary text-primary-foreground shadow-md'
                          : 'bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    #{i + 1} —{' '}
                    {new Date(r.completado_en).toLocaleDateString('es-CL')}
                  </button>
                ))}
              </div>
            </div>
            {datosExamen.resultados.length >= 2 && (
              <button
                onClick={() => {
                  setModoComparar(!modoComparar)
                  if (!modoComparar) {
                    setIntentosComparar([0, 1])
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                  modoComparar
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'border border-input bg-background text-muted-foreground hover:text-foreground'
                }`}
              >
                <GitCompareArrows className="h-4 w-4" />
                Comparar
              </button>
            )}
          </div>

          {/* Vista de comparación */}
          {modoComparar && (
            <VistaCompararIntentos
              resultados={datosExamen.resultados}
              intentosSeleccionados={intentosComparar}
            />
          )}

          {/* Vista de intento individual */}
          {!modoComparar && intentoActual && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <CardStat
                  titulo="Puntaje"
                  valor={`${intentoActual.puntaje}%`}
                  icono={Target}
                  variante="primary"
                />

                <CardStat
                  titulo="Nota"
                  valor={intentoActual.nota}
                  icono={GraduationCap}
                />

                <CardStat
                  titulo="Correctas"
                  valor={`${intentoActual.correctas}/${intentoActual.total_preguntas}`}
                  icono={Check}
                  variante="exito"
                />

                <CardStat
                  titulo="Fecha"
                  valor={new Date(
                    intentoActual.completado_en
                  ).toLocaleDateString('es-CL')}
                  icono={Calendar}
                  variante="primary"
                />
              </div>

              {/* Gráficos del intento */}
              <div className="grid gap-4 lg:grid-cols-2">
                {/* Aciertos por concepto */}
                <Card>
                  <CardHeader>
                    <CardTitle>Aciertos por concepto</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer
                      config={chartConfig}
                      className="h-[250px] w-full"
                    >
                      <BarChart data={datosConceptos} layout="vertical">
                        <CartesianGrid
                          stroke="var(--border)"
                          vertical={false}
                          horizontal={false}
                        />
                        <XAxis
                          type="number"
                          domain={[0, 100]}
                          tick={{
                            fontSize: 12,
                            fill: 'var(--muted-foreground)',
                          }}
                        />
                        <YAxis
                          type="category"
                          dataKey="concepto"
                          width={140}
                          tick={{
                            fontSize: 12,
                            fill: 'var(--muted-foreground)',
                          }}
                        />
                        <ReferenceLine
                          x={60}
                          stroke="var(--muted-foreground)"
                          strokeDasharray="4 4"
                          strokeOpacity={0.4}
                        >
                          <Label
                            value="Aprobado"
                            position="insideTop"
                            fontSize={10}
                            fill="var(--muted-foreground)"
                          />
                        </ReferenceLine>
                        <ChartTooltip
                          content={<ChartTooltipContent />}
                        />
                        <Bar
                          dataKey="aciertos"
                          fill="var(--color-aciertos)"
                          radius={[0, 4, 4, 0]}
                        />
                      </BarChart>
                    </ChartContainer>
                  </CardContent>
                </Card>

                {/* Dificultad vs acierto */}
                <Card>
                  <CardHeader>
                    <CardTitle>Dificultad vs acierto</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer
                      config={chartConfig}
                      className="h-[250px] w-full"
                    >
                      <BarChart data={datosDificultad}>
                        <CartesianGrid
                          stroke="var(--border)"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="dificultad"
                          tick={{
                            fontSize: 12,
                            fill: 'var(--muted-foreground)',
                          }}
                        />
                        <YAxis
                          domain={[0, 100]}
                          tick={{
                            fontSize: 12,
                            fill: 'var(--muted-foreground)',
                          }}
                        />
                        <ReferenceLine
                          y={60}
                          stroke="var(--muted-foreground)"
                          strokeDasharray="4 4"
                          strokeOpacity={0.4}
                        >
                          <Label
                            value="Aprobado"
                            position="insideTopRight"
                            fontSize={10}
                            fill="var(--muted-foreground)"
                          />
                        </ReferenceLine>
                        <ChartTooltip
                          content={<ChartTooltipContent />}
                        />
                        <Bar
                          dataKey="aciertos"
                          fill="var(--color-aciertos)"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ChartContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Tabla de respuestas */}
              <Card>
                <CardHeader>
                  <CardTitle>Detalle de respuestas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b text-left text-muted-foreground">
                          <th className="pb-2 pr-3 font-medium">Concepto</th>
                          <th className="pb-2 pr-3 font-medium">Pregunta</th>
                          <th className="pb-2 pr-3 font-medium">
                            Tu respuesta
                          </th>
                          <th className="pb-2 pr-3 font-medium">Correcta</th>
                          <th className="pb-2 pr-3 font-medium">Dificultad</th>
                          <th className="pb-2 pr-3 font-medium">Tiempo</th>
                          <th className="pb-2 font-medium">Resultado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {intentoActual.respuestas.map((resp, i) => {
                          const esCorrecta = !resp.respuesta_incorrecta
                          return (
                            <tr key={i} className="border-b last:border-0">
                              <td className="py-2.5 pr-3 align-top">
                                <span className="text-xs">{resp.concepto}</span>
                              </td>
                              <td className="py-2.5 pr-3 align-top">
                                <span className="line-clamp-2">
                                  {resp.pregunta}
                                </span>
                              </td>
                              <td className="py-2.5 pr-3 align-top">
                                <span
                                  className={
                                    esCorrecta
                                      ? 'text-foreground'
                                      : 'text-destructive'
                                  }
                                >
                                  {esCorrecta ? '—' : resp.respuesta_incorrecta}
                                </span>
                              </td>
                              <td className="py-2.5 pr-3 align-top">
                                <span className="text-foreground">
                                  {resp.respuesta_correcta}
                                </span>
                              </td>
                              <td className="py-2.5 pr-3 align-top">
                                <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs">
                                  {resp.dificultad === 1
                                    ? 'Básico'
                                    : resp.dificultad === 2
                                      ? 'Intermedio'
                                      : 'Avanzado'}
                                </span>
                              </td>
                              <td className="py-2.5 pr-3 align-top">
                                <span className="text-muted-foreground">
                                  {resp.tiempo_por_pregunta}s
                                </span>
                              </td>
                              <td className="py-2.5 align-top">
                                {esCorrecta ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-600 dark:text-green-400">
                                    <Check className="h-3 w-3" /> Correcta
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                                    <X className="h-3 w-3" /> Incorrecta
                                  </span>
                                )}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}
    </div>
  )
}

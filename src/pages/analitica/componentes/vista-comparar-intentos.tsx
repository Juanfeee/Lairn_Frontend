// Vista de comparación entre intentos de un examen.
// Muestra gráficos agrupados lado a lado para comparar el rendimiento.
// Se activa cuando el usuario tiene 2+ intentos en un examen.

import { useMemo } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Target, GraduationCap, Check, Clock } from 'lucide-react'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ReferenceLine, Label } from 'recharts'
import type { Resultado } from '@/types/analitica'

// Colores para cada intento (hasta 5).
const COLORES_INTENTOS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
]

export function VistaCompararIntentos({
  resultados,
  intentosSeleccionados,
}: {
  resultados: Resultado[]
  intentosSeleccionados: number[]
}) {
  // Intentos filtrados por la selección del usuario.
  const intentos = useMemo(
    () => intentosSeleccionados.map((idx) => resultados[idx]).filter(Boolean),
    [resultados, intentosSeleccionados]
  )

  // Configuración de colores dinámica según los intentos seleccionados.
  const chartConfig = useMemo(() => {
    const config: ChartConfig = {}
    intentos.forEach((r, i) => {
      config[`intento_${r.id}`] = {
        label: `Intento #${resultados.indexOf(r) + 1}`,
        color: COLORES_INTENTOS[i % COLORES_INTENTOS.length],
      }
    })
    return config
  }, [intentos, resultados])

  // --- Datos para gráfico de puntaje y nota ---
  const datosPuntaje = useMemo(
    () =>
      intentos.map((r) => ({
        intento: `#${resultados.indexOf(r) + 1}`,
        puntaje: r.puntaje,
        nota: r.nota * 20, // Escalar nota (1-5) a % para comparar visualmente
      })),
    [intentos, resultados]
  )

  // --- Datos para gráfico de aciertos por concepto ---
  const datosConceptos = useMemo(() => {
    const conceptosSet = new Set<string>()
    const datosPorIntento = new Map<number, Map<string, { correctas: number; total: number }>>()

    for (const r of intentos) {
      const mapa = new Map<string, { correctas: number; total: number }>()
      for (const resp of r.respuestas) {
        conceptosSet.add(resp.concepto)
        const actual = mapa.get(resp.concepto) ?? { correctas: 0, total: 0 }
        const esCorrecta = !resp.respuesta_incorrecta
        mapa.set(resp.concepto, {
          correctas: actual.correctas + (esCorrecta ? 1 : 0),
          total: actual.total + 1,
        })
      }
      datosPorIntento.set(r.id, mapa)
    }

    // Top 5 conceptos por frecuencia.
    const conceptos = Array.from(conceptosSet)
      .map((c) => {
        let totalApariciones = 0
        for (const r of intentos) {
          const mapa = datosPorIntento.get(r.id)
          if (mapa?.has(c)) totalApariciones++
        }
        return { concepto: c, apariciones: totalApariciones }
      })
      .sort((a, b) => b.apariciones - a.apariciones)
      .slice(0, 5)
      .map((c) => c.concepto)

    return conceptos.map((concepto) => {
      const fila: Record<string, string | number> = {
        concepto: concepto.length > 20 ? concepto.slice(0, 20) + '…' : concepto,
      }
      for (const r of intentos) {
        const mapa = datosPorIntento.get(r.id)
        const datos = mapa?.get(concepto)
        fila[`intento_${r.id}`] = datos
          ? Math.round((datos.correctas / datos.total) * 100)
          : 0
      }
      return fila
    })
  }, [intentos, resultados])

  // --- Datos para gráfico de dificultad vs acierto ---
  const datosDificultad = useMemo(() => {
    return [1, 2, 3].map((d) => {
      const fila: Record<string, string | number> = { dificultad: d === 1 ? 'Básico' : d === 2 ? 'Intermedio' : 'Avanzado' }
      for (const r of intentos) {
        let correctas = 0
        let total = 0
        for (const resp of r.respuestas) {
          if (resp.dificultad === d) {
            total++
            if (!resp.respuesta_incorrecta) correctas++
          }
        }
        fila[`intento_${r.id}`] = total > 0 ? Math.round((correctas / total) * 100) : 0
      }
      return fila
    })
  }, [intentos])

  // --- Datos para gráfico de tiempo promedio por concepto ---
  const datosTiempo = useMemo(() => {
    const conceptosSet = new Set<string>()
    const datosPorIntento = new Map<number, Map<string, { suma: number; cantidad: number }>>()

    for (const r of intentos) {
      const mapa = new Map<string, { suma: number; cantidad: number }>()
      for (const resp of r.respuestas) {
        conceptosSet.add(resp.concepto)
        const actual = mapa.get(resp.concepto) ?? { suma: 0, cantidad: 0 }
        mapa.set(resp.concepto, {
          suma: actual.suma + resp.tiempo_por_pregunta,
          cantidad: actual.cantidad + 1,
        })
      }
      datosPorIntento.set(r.id, mapa)
    }

    const conceptos = Array.from(conceptosSet)
      .map((c) => {
        let totalApariciones = 0
        for (const r of intentos) {
          const mapa = datosPorIntento.get(r.id)
          if (mapa?.has(c)) totalApariciones++
        }
        return { concepto: c, apariciones: totalApariciones }
      })
      .sort((a, b) => b.apariciones - a.apariciones)
      .slice(0, 5)
      .map((c) => c.concepto)

    return conceptos.map((concepto) => {
      const fila: Record<string, string | number> = {
        concepto: concepto.length > 20 ? concepto.slice(0, 20) + '…' : concepto,
      }
      for (const r of intentos) {
        const mapa = datosPorIntento.get(r.id)
        const datos = mapa?.get(concepto)
        fila[`intento_${r.id}`] = datos
          ? Math.round(datos.suma / datos.cantidad)
          : 0
      }
      return fila
    })
  }, [intentos, resultados])

  // Keys de los intentos para las barras.
  const intentoKeys = intentos.map((r) => `intento_${r.id}`)

  if (intentos.length < 2) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
        <p className="text-sm font-medium text-muted-foreground">
          Selecciona al menos 2 intentos para comparar
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cards de comparación rápida */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Puntajes
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {intentos.map((r) => (
                <div key={r.id} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    #{resultados.indexOf(r) + 1}
                  </span>
                  <span className="font-bold">{r.puntaje}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Notas
            </CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {intentos.map((r) => (
                <div key={r.id} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    #{resultados.indexOf(r) + 1}
                  </span>
                  <span className="font-bold">{r.nota}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Correctas
            </CardTitle>
            <Check className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {intentos.map((r) => (
                <div key={r.id} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    #{resultados.indexOf(r) + 1}
                  </span>
                  <span className="font-bold">
                    {r.correctas}/{r.total_preguntas}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tiempo promedio
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {intentos.map((r) => {
                const tiempoPromedio = r.respuestas.length
                  ? Math.round(
                      r.respuestas.reduce((acc, resp) => acc + resp.tiempo_por_pregunta, 0) /
                        r.respuestas.length
                    )
                  : 0
                return (
                  <div key={r.id} className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      #{resultados.indexOf(r) + 1}
                    </span>
                    <span className="font-bold">{tiempoPromedio}s</span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos de comparación */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Puntaje y nota */}
        <Card>
          <CardHeader>
            <CardTitle>Puntaje y nota</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <BarChart data={datosPuntaje}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="intento" tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                <ReferenceLine
                  y={60}
                  stroke="var(--muted-foreground)"
                  strokeDasharray="4 4"
                  strokeOpacity={0.4}
                >
                  <Label value="Aprobado" position="insideTopRight" fontSize={10} fill="var(--muted-foreground)" />
                </ReferenceLine>
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="puntaje" name="Puntaje" fill={COLORES_INTENTOS[0]} radius={[4, 4, 0, 0]} />
                <Bar dataKey="nota" name="Nota (×20)" fill={COLORES_INTENTOS[1]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Aciertos por concepto */}
        <Card>
          <CardHeader>
            <CardTitle>Aciertos por concepto</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <BarChart data={datosConceptos} layout="vertical">
                <CartesianGrid stroke="var(--border)" vertical={false} horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                <YAxis type="category" dataKey="concepto" width={120} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                <ReferenceLine
                  x={60}
                  stroke="var(--muted-foreground)"
                  strokeDasharray="4 4"
                  strokeOpacity={0.4}
                >
                  <Label value="Aprobado" position="insideTop" fontSize={10} fill="var(--muted-foreground)" />
                </ReferenceLine>
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                {intentoKeys.map((key, i) => (
                  <Bar
                    key={key}
                    dataKey={key}
                    name={`#${resultados.indexOf(intentos[i]) + 1}`}
                    fill={COLORES_INTENTOS[i % COLORES_INTENTOS.length]}
                    radius={[0, 4, 4, 0]}
                  />
                ))}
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
            <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <BarChart data={datosDificultad}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="dificultad" tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                <ReferenceLine
                  y={60}
                  stroke="var(--muted-foreground)"
                  strokeDasharray="4 4"
                  strokeOpacity={0.4}
                >
                  <Label value="Aprobado" position="insideTopRight" fontSize={10} fill="var(--muted-foreground)" />
                </ReferenceLine>
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                {intentoKeys.map((key, i) => (
                  <Bar
                    key={key}
                    dataKey={key}
                    name={`#${resultados.indexOf(intentos[i]) + 1}`}
                    fill={COLORES_INTENTOS[i % COLORES_INTENTOS.length]}
                    radius={[4, 4, 0, 0]}
                  />
                ))}
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Tiempo promedio por concepto */}
        <Card>
          <CardHeader>
            <CardTitle>Tiempo promedio por concepto</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <BarChart data={datosTiempo} layout="vertical">
                <defs>
                  {COLORES_INTENTOS.map((color, i) => (
                    <linearGradient key={i} id={`gradCompT${i}`} x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={color} stopOpacity={0.4} />
                      <stop offset="100%" stopColor={color} stopOpacity={1} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid stroke="var(--border)" vertical={false} horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                <YAxis type="category" dataKey="concepto" width={120} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) => [`${value}s`, '']}
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                {intentoKeys.map((key, i) => (
                  <Bar
                    key={key}
                    dataKey={key}
                    name={`#${resultados.indexOf(intentos[i]) + 1}`}
                    fill={`url(#gradCompT${i % COLORES_INTENTOS.length})`}
                    radius={[0, 4, 4, 0]}
                  />
                ))}
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

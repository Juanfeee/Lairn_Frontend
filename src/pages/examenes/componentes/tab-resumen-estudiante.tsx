// Tab de resumen global del curso para el estudiante.
//
// Muestra el dominio de conceptos del estudiante usando el endpoint mi-conocimiento.
// Incluye cards de conceptos destacados, gráfico de dona por nivel,
// barras de top conceptos y tabla completa.

import { useMemo } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { AlertTriangle, Zap, BookOpen, CheckCircle2 } from 'lucide-react'
import { CardStat } from '@/components/card-stat'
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
  PieChart,
  Pie,
  Cell,
  ReferenceLine,
  Label,
} from 'recharts'
import type { MiConocimiento } from '@/types/analitica'

// Colores para los niveles de dominio (usando variables del tema de gráficos).
const COLORES_NIVEL: Record<number, string> = {
  1: 'var(--chart-1)',
  2: 'var(--chart-2)',
  3: 'var(--chart-3)',
}

const LABELS_NIVEL: Record<number, string> = {
  1: 'Débil',
  2: 'En desarrollo',
  3: 'Dominado',
}

export function TabResumenEstudiante({
  conocimiento,
}: {
  conocimiento: MiConocimiento
}) {
  const { resumen_global } = conocimiento
  const conceptos = resumen_global.conceptos

  // Conteo por nivel.
  const conteoPorNivel = useMemo(() => {
    const conteo = { 1: 0, 2: 0, 3: 0 }
    for (const c of conceptos) {
      conteo[c.nivel as keyof typeof conteo]++
    }
    return conteo
  }, [conceptos])

  // Datos para gráfico de dona.
  const datosDona = useMemo(
    () =>
      [
        { nivel: 'Débil', cantidad: conteoPorNivel[1], fill: COLORES_NIVEL[1] },
        {
          nivel: 'En desarrollo',
          cantidad: conteoPorNivel[2],
          fill: COLORES_NIVEL[2],
        },
        { nivel: 'Dominado', cantidad: conteoPorNivel[3], fill: COLORES_NIVEL[3] },
      ].filter((d) => d.cantidad > 0),
    [conteoPorNivel]
  )

  const donaConfig = {
    cantidad: { label: 'Conceptos' },
  } satisfies ChartConfig

  // Top 10 conceptos por % de acierto.
  const topConceptos = useMemo(
    () =>
      [...conceptos]
        .sort((a, b) => b.porcentaje_acierto - a.porcentaje_acierto)
        .slice(0, 10)
        .map((c) => ({
          concepto:
            c.concepto.length > 25 ? c.concepto.slice(0, 25) + '…' : c.concepto,
          aciertos: c.porcentaje_acierto,
        })),
    [conceptos]
  )

  const barrasConfig = {
    aciertos: { label: 'Aciertos (%)', color: 'var(--chart-2)' },
  } satisfies ChartConfig

  // Concepto más débil y más fuerte.
  const conceptoDebil = conceptos.find(
    (c) => c.concepto === resumen_global.concepto_mas_debil
  )
  const conceptoFuerte = conceptos.find(
    (c) => c.concepto === resumen_global.concepto_mas_fuerte
  )

  return (
    <div className="space-y-6">
      {/* Cards de conceptos destacados */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CardStat
          titulo="Concepto más débil"
          valor={conceptoDebil?.concepto ?? '—'}
          icono={AlertTriangle}
          variante="destructivo"
          subtitulo={
            conceptoDebil
              ? `${conceptoDebil.porcentaje_acierto}% de acierto`
              : undefined
          }
        />

        <CardStat
          titulo="Concepto más fuerte"
          valor={conceptoFuerte?.concepto ?? '—'}
          icono={Zap}
          variante="exito"
          subtitulo={
            conceptoFuerte
              ? `${conceptoFuerte.porcentaje_acierto}% de acierto`
              : undefined
          }
        />

        <CardStat
          titulo="Total conceptos"
          valor={conceptos.length}
          icono={BookOpen}
          variante="primary"
        />

        <CardStat
          titulo="Dominados"
          valor={conteoPorNivel[3]}
          icono={CheckCircle2}
          variante="exito"
          subtitulo={`de ${conceptos.length} conceptos`}
        />
      </div>

      {/* Gráficos */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Dona: distribución por nivel */}
        <Card>
          <CardHeader>
            <CardTitle>Distribución por nivel</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <ChartContainer
              config={donaConfig}
              className="h-[250px] w-full max-w-[300px]"
            >
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent />} />
                <Pie
                  data={datosDona}
                  dataKey="cantidad"
                  nameKey="nivel"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  strokeWidth={2}
                  stroke="hsl(var(--background))"
                >
                  {datosDona.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
          </CardContent>
          {/* Leyenda manual */}
          <div className="flex items-center justify-center gap-4 pb-4">
            {datosDona.map((entry) => (
              <div
                key={entry.nivel}
                className="flex items-center gap-1.5 text-xs"
              >
                <div
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: entry.fill }}
                />
                <span className="text-muted-foreground">
                  {entry.nivel} ({entry.cantidad})
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Barras: top conceptos */}
        <Card>
          <CardHeader>
            <CardTitle>Top 10 conceptos por acierto</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={barrasConfig}
              className="h-[250px] w-full"
            >
              <BarChart data={topConceptos} layout="vertical">
                <CartesianGrid
                  stroke="var(--border)"
                  vertical={false}
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                />
                <YAxis
                  type="category"
                  dataKey="concepto"
                  width={140}
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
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
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="aciertos"
                  fill="var(--color-aciertos)"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Tabla de todos los conceptos */}
      <Card>
        <CardHeader>
          <CardTitle>Todos los conceptos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-h-[400px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-background z-10">
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 pr-3 font-medium">Concepto</th>
                  <th className="pb-2 pr-3 font-medium text-center">Intentos</th>
                  <th className="pb-2 pr-3 font-medium text-center">Correctas</th>
                  <th className="pb-2 pr-3 font-medium text-center">% Acierto</th>
                  <th className="pb-2 font-medium text-center">Nivel</th>
                </tr>
              </thead>
              <tbody>
                {conceptos.map((c, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-2.5 pr-3">
                      <span className="line-clamp-1">{c.concepto}</span>
                    </td>
                    <td className="py-2.5 pr-3 text-center text-muted-foreground">
                      {c.intentos}
                    </td>
                    <td className="py-2.5 pr-3 text-center text-muted-foreground">
                      {c.correctas}
                    </td>
                    <td className="py-2.5 pr-3 text-center font-mono font-medium">
                      {c.porcentaje_acierto}%
                    </td>
                    <td className="py-2.5 text-center">
                      <span
                        className="inline-block rounded-full px-2.5 py-0.5 text-xs font-medium"
                        style={{
                          backgroundColor: `${COLORES_NIVEL[c.nivel]}15`,
                          color: COLORES_NIVEL[c.nivel],
                        }}
                      >
                        {LABELS_NIVEL[c.nivel]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

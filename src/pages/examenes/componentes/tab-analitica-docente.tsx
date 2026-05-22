// Tab de analítica para el docente.
//
// Muestra rendimiento por estudiante (tabla con Sheet de detalle),
// rendimiento por examen (cards), análisis por dificultad y conceptos
// débiles/fuertes del curso.

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import {
  Clock,
  Loader2,
  Users,
  Mail,
  BarChart3,
  Target,
  Zap,
} from 'lucide-react'
import { dificultadConfig, colorNota, colorAprobados } from '../utilidades'
import type {
  ResumenCursoDocente,
  PatronesCurso,
  EstudianteResumen,
} from '@/types/analitica'

interface TabAnaliticaDocenteProps {
  resumen: ResumenCursoDocente | null
  patrones: PatronesCurso | null
  cargandoPatrones: boolean
  cargandoResumen: boolean
}

export function TabAnaliticaDocente({
  resumen,
  patrones,
  cargandoPatrones,
  cargandoResumen,
}: TabAnaliticaDocenteProps) {
  const [estudianteDetalle, setEstudianteDetalle] =
    useState<EstudianteResumen | null>(null)

  return (
    <div className="space-y-6">
      {/* Estado de carga */}
      {cargandoPatrones && cargandoResumen && (
        <div className="flex h-[40vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Sección 1: Rendimiento por Estudiante */}
      {!cargandoResumen &&
        resumen &&
        resumen.estudiantes.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              Rendimiento por Estudiante
            </h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Estudiante</TableHead>
                  <TableHead className="hidden sm:table-cell">
                    Email
                  </TableHead>
                  <TableHead className="text-center">Exámenes</TableHead>
                  <TableHead className="text-center">Promedio</TableHead>
                  <TableHead className="text-center hidden md:table-cell">
                    Aprobados
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {resumen.estudiantes.map((est) => (
                  <TableRow
                    key={est.estudiante_id}
                    className="cursor-pointer"
                    onClick={() => setEstudianteDetalle(est)}
                  >
                    <TableCell>
                      <p className="font-medium">{est.nombre}</p>
                      <p className="text-xs text-muted-foreground sm:hidden flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {est.email}
                      </p>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5" />
                        {est.email}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="text-sm font-medium">
                        {est.examenes_presentados}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span
                        className={`text-sm font-bold ${colorNota(est.nota_promedio)}`}
                      >
                        {est.nota_promedio.toFixed(1)}
                      </span>
                    </TableCell>
                    <TableCell className="text-center hidden md:table-cell">
                      <Badge
                        variant="outline"
                        className={`text-xs ${colorAprobados(
                          est.examenes_presentados > 0
                            ? Math.round(
                                (est.aprobados /
                                  est.examenes_presentados) *
                                  100
                              )
                            : 0
                        )}`}
                      >
                        {est.aprobados}/{est.examenes_presentados}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

      {/* Estado vacío de analítica */}
      {!cargandoPatrones &&
        (!patrones ||
          !patrones.examenes ||
          patrones.examenes.length === 0) && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
            <BarChart3 className="h-10 w-10 text-muted-foreground/50" />
            <p className="mt-3 text-sm font-medium text-muted-foreground">
              Aún no hay datos de rendimiento
            </p>
            <p className="text-xs text-muted-foreground/70">
              Los datos aparecerán cuando los estudiantes rindan exámenes
            </p>
          </div>
        )}

      {/* Secciones de analítica por examen */}
      {!cargandoPatrones &&
        patrones &&
        patrones.examenes &&
        patrones.examenes.length > 0 && (
          <>
            {/* Sección 2: Rendimiento por Examen */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                Rendimiento por Examen
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {patrones.examenes.map((examen) => (
                  <Card key={examen.examen_id}>
                    <CardContent className="p-4 space-y-2">
                      <p className="text-sm font-semibold line-clamp-1">
                        {examen.titulo}
                      </p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {examen.total_presentaciones} presentaciones
                        </span>
                        <span
                          className={`font-bold text-sm ${colorNota(examen.nota_promedio)}`}
                        >
                          {examen.nota_promedio.toFixed(1)}
                        </span>
                      </div>
                      {/* Barra de aprobados */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">
                            Aprobados
                          </span>
                          <span className="font-medium">
                            {examen.porcentaje_aprobados}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${
                              examen.porcentaje_aprobados >= 80
                                ? 'bg-emerald-500'
                                : examen.porcentaje_aprobados >= 60
                                  ? 'bg-amber-500'
                                  : 'bg-red-500'
                            }`}
                            style={{
                              width: `${examen.porcentaje_aprobados}%`,
                            }}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Sección 3: Análisis por Dificultad */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                Análisis por Dificultad
              </h3>
              <div className="grid gap-3 sm:grid-cols-3">
                {patrones.analisis_por_dificultad.map((dif) => (
                  <Card key={dif.dificultad}>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
                            dificultadConfig[dif.dificultad]?.clase ||
                            dificultadConfig[1].clase
                          }`}
                        >
                          {dif.nombre}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {dif.total_preguntas} preg.
                        </span>
                      </div>
                      <div className="space-y-1">
                        <p className="text-2xl font-bold">
                          {dif.porcentaje_acierto}%
                        </p>
                        <p className="text-xs text-muted-foreground">
                          tasa de acierto
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>
                          {dif.tiempo_promedio_segundos}s promedio
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Sección 4: Conceptos débiles y fuertes */}
            <div className="grid gap-4 lg:grid-cols-2">
              {/* Conceptos más débiles */}
              <Card>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-red-500" />
                    <h3 className="text-sm font-semibold">
                      Conceptos más débiles
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {patrones.conceptos_mas_debiles
                      .slice(0, 5)
                      .map((concepto, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between rounded-lg border p-2.5"
                        >
                          <span className="text-sm line-clamp-1 flex-1">
                            {concepto.concepto}
                          </span>
                          <Badge
                            variant="outline"
                            className="text-xs bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800 ml-2"
                          >
                            {concepto.porcentaje_acierto}%
                          </Badge>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>

              {/* Conceptos más fuertes */}
              <Card>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-emerald-500" />
                    <h3 className="text-sm font-semibold">
                      Conceptos más fuertes
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {patrones.conceptos_mas_fuertes
                      .slice(0, 5)
                      .map((concepto, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between rounded-lg border p-2.5"
                        >
                          <span className="text-sm line-clamp-1 flex-1">
                            {concepto.concepto}
                          </span>
                          <Badge
                            variant="outline"
                            className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800 ml-2"
                          >
                            {concepto.porcentaje_acierto}%
                          </Badge>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}

      {/* Sheet de detalle del estudiante */}
      <Sheet
        open={!!estudianteDetalle}
        onOpenChange={(open) => !open && setEstudianteDetalle(null)}
      >
        <SheetContent side="right">
          {estudianteDetalle && (
            <>
              <SheetHeader>
                <SheetTitle>{estudianteDetalle.nombre}</SheetTitle>
                <SheetDescription>
                  {estudianteDetalle.email}
                </SheetDescription>
              </SheetHeader>

              <div className="flex-1 overflow-y-auto space-y-4 px-4">
                {/* Stats del estudiante */}
                <div className="grid grid-cols-3 gap-3">
                  <Card size="sm">
                    <CardContent className="p-3 text-center">
                      <p className="text-xs text-muted-foreground">
                        Exámenes
                      </p>
                      <p className="text-lg font-bold">
                        {estudianteDetalle.examenes_presentados}
                      </p>
                    </CardContent>
                  </Card>
                  <Card size="sm">
                    <CardContent className="p-3 text-center">
                      <p className="text-xs text-muted-foreground">
                        Promedio
                      </p>
                      <p
                        className={`text-lg font-bold ${colorNota(estudianteDetalle.nota_promedio)}`}
                      >
                        {estudianteDetalle.nota_promedio.toFixed(1)}
                      </p>
                    </CardContent>
                  </Card>
                  <Card size="sm">
                    <CardContent className="p-3 text-center">
                      <p className="text-xs text-muted-foreground">
                        Aprobados
                      </p>
                      <p className="text-lg font-bold">
                        {estudianteDetalle.aprobados}/
                        {estudianteDetalle.examenes_presentados}
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Barra de aprobados */}
                {estudianteDetalle.examenes_presentados > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        Tasa de aprobación
                      </span>
                      <span className="font-medium">
                        {Math.round(
                          (estudianteDetalle.aprobados /
                            estudianteDetalle.examenes_presentados) *
                            100
                        )}
                        %
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          Math.round(
                            (estudianteDetalle.aprobados /
                              estudianteDetalle.examenes_presentados) *
                              100
                          ) >= 80
                            ? 'bg-emerald-500'
                            : Math.round(
                                  (estudianteDetalle.aprobados /
                                    estudianteDetalle.examenes_presentados) *
                                    100
                                ) >= 60
                              ? 'bg-amber-500'
                              : 'bg-red-500'
                        }`}
                        style={{
                          width: `${Math.round(
                            (estudianteDetalle.aprobados /
                              estudianteDetalle.examenes_presentados) *
                              100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Conceptos débiles */}
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-muted-foreground">
                    Conceptos débiles
                  </h4>
                  {estudianteDetalle.conceptos_debiles.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {estudianteDetalle.conceptos_debiles.map(
                        (concepto, i) => (
                          <Badge
                            key={i}
                            variant="outline"
                            className="text-xs bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800"
                          >
                            {concepto}
                          </Badge>
                        )
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Sin conceptos débiles registrados
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}

// Tab de exámenes para el docente.
//
// Muestra un grid de cards con los exámenes del curso, botón para crear
// nuevo examen y estado vacío cuando no hay exámenes.

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  FileText,
  Clock,
  HelpCircle,
  Plus,
  RotateCw,
} from 'lucide-react'
import { ModalCrearExamen } from './modal-crear-examen'
import { dificultadConfig } from '../utilidades'
import type { Examen } from '@/types/examen'

interface TabExamenesDocenteProps {
  examenes: Examen[]
  cargandoExamenes: boolean
  cursoId: number
  onExamenCreado: (examen: Examen) => void
}

export function TabExamenesDocente({
  examenes,
  cargandoExamenes,
  cursoId,
  onExamenCreado,
}: TabExamenesDocenteProps) {
  const [modalCrearExamen, setModalCrearExamen] = useState(false)

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setModalCrearExamen(true)}>
          <Plus className="h-4 w-4" />
          Crear Examen
        </Button>
      </div>

      {/* Estado vacío de exámenes */}
      {examenes.length === 0 && !cargandoExamenes && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
          <FileText className="h-10 w-10 text-muted-foreground/50" />
          <p className="mt-3 text-sm font-medium text-muted-foreground">
            No hay exámenes en este curso
          </p>
          <p className="text-xs text-muted-foreground/70">
            Crea un examen para comenzar
          </p>
        </div>
      )}

      {/* Grid de cards de exámenes */}
      {examenes.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {examenes.map((examen) => {
            const dif =
              dificultadConfig[examen.dificultad_inicial] ||
              dificultadConfig[1]
            const IconoDificultad = dif.icono

            return (
              <Card
                key={examen.id}
                className="h-full flex flex-col transition-all hover:shadow-md hover:border-primary/30 group"
              >
                <CardContent className="p-5 flex flex-col flex-1 gap-3">
                  {/* Título + badge de dificultad */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-base line-clamp-1 group-hover:text-primary transition-colors">
                        {examen.titulo}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-1 mt-0.5">
                        {examen.tema || 'Sin tema'}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${dif.clase}`}
                    >
                      <IconoDificultad className="h-3 w-3" />
                      {dif.label}
                    </span>
                  </div>

                  {/* Stats compactas */}
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <HelpCircle className="h-3.5 w-3.5" />
                      <span>{examen.num_preguntas} preg.</span>
                    </div>
                    <div className="h-3 w-px bg-border" />
                    <div className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{examen.tiempo} min</span>
                    </div>
                    <div className="h-3 w-px bg-border" />
                    <div className="flex items-center gap-1">
                      <RotateCw className="h-3.5 w-3.5" />
                      <span>
                        {examen.max_intentos === 0
                          ? 'Ilimitados'
                          : `${examen.max_intentos} intentos`}
                      </span>
                    </div>
                  </div>

                  {/* Espacio para alinear con el footer */}
                  <div className="mt-auto" />
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Modal para crear examen */}
      <ModalCrearExamen
        abierta={modalCrearExamen}
        onCerrar={() => setModalCrearExamen(false)}
        onExamenCreado={onExamenCreado}
        cursoId={cursoId}
      />
    </div>
  )
}

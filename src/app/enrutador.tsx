// Enrutador principal de la aplicación.
// Define todas las rutas y componentes selectores por rol (*PorRol).
//
// Estructura de rutas:
//   /iniciar-sesion  → PaginaLogin (pública)
//   /*               → RutasPrivadas (requiere autenticación)
//     /                  → Dashboard (vista diferente por rol)
//     /usuarios          → Solo Administrador
//     /mis-cursos/:id/examenes → Docente y Estudiante (vistas distintas)
//     /analitica         → Administrador y Docente (vistas distintas)
//
// Los componentes *PorRol resuelven qué página renderizar según el rol del usuario,
// ya que React Router no permite múltiples rutas en el mismo path.

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ProveedorAuth } from '@/context/contexto-auth'
import { Layout } from '@/app/layout'
import { RutaProtegida } from '@/utilities/rutas-protegidas'
import { PaginaLogin } from '@/pages/auth/pagina-login'
import { PaginaDashboardAdmin } from '@/pages/dashboard/pagina-dashboard-admin'
import { PaginaDashboardDocente } from '@/pages/dashboard/pagina-dashboard-docente'
import { PaginaDashboardEstudiante } from '@/pages/dashboard/pagina-dashboard-estudiante'
import { PaginaUsuarios } from '@/pages/usuarios/pagina-usuarios'
import { PaginaExamenesCursoEstudiante } from '@/pages/examenes/pagina-examenes-curso-estudiante'
import { PaginaAnaliticaAdmin } from '@/pages/analitica/pagina-analitica-admin'
import { PaginaAnaliticaDocente } from '@/pages/analitica/pagina-analitica-docente'
import { PaginaAnaliticaEstudiante } from '@/pages/analitica/pagina-analitica-estudiante'
import { VistaAvanceCurso } from '@/pages/analitica/componentes/vista-avance-curso'
import { PaginaCursosDocente } from '@/pages/cursos/pagina-cursos-docente'
import { PaginaExamenesCursoDocente } from '@/pages/examenes/pagina-examenes-curso-docente'
import { PaginaRendirExamen } from '@/pages/examenes/pagina-rendir-examen'
import { PaginaCursosEstudiante } from '@/pages/cursos/pagina-cursos-estudiante'

import { ROLES } from '@/types/usuario'
import { useAuth } from '@/context/contexto-auth/use-auth'
import { Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'

// Selector por rol para el Dashboard: cada rol ve su propia vista.
function PaginaDashboardPorRol() {
  const { rol } = useAuth()

  if (rol === ROLES.ADMIN) return <PaginaDashboardAdmin />
  if (rol === ROLES.DOCENTE) return <PaginaDashboardDocente />
  if (rol === ROLES.ESTUDIANTE) return <PaginaDashboardEstudiante />
  return <Navigate to="/iniciar-sesion" replace />
}

// Selector por rol para Exámenes del Curso: Docente gestiona, Estudiante rinde.
function PaginaExamenesCursoPorRol() {
  const { rol } = useAuth()

  if (rol === ROLES.DOCENTE) return <PaginaExamenesCursoDocente />
  if (rol === ROLES.ESTUDIANTE) return <PaginaExamenesCursoEstudiante />
  return <Navigate to="/" replace />
}

// Selector por rol para Analítica: Admin ve métricas globales, Docente las de sus cursos, Estudiante su rendimiento.
function PaginaAnaliticaPorRol() {
  const { rol } = useAuth()

  if (rol === ROLES.ADMIN) return <PaginaAnaliticaAdmin />
  if (rol === ROLES.DOCENTE) return <PaginaAnaliticaDocente />
  if (rol === ROLES.ESTUDIANTE) return <PaginaAnaliticaEstudiante />
  return <Navigate to="/" replace />
}

// Selector por rol para Mis Cursos: Docente gestiona, Estudiante ve los suyos.
function PaginaCursosPorRol() {
  const { rol } = useAuth()

  if (rol === ROLES.DOCENTE) return <PaginaCursosDocente />
  if (rol === ROLES.ESTUDIANTE) return <PaginaCursosEstudiante />
  return <Navigate to="/" replace />
}

// Agrupa todas las rutas privadas dentro del Layout compartido.
// Cada ruta está envuelta en RutaProtegida con los roles que pueden acceder.
function RutasPrivadas() {
  return (
    <Layout>
      <Routes>
        <Route
          path="/"
          element={
            <RutaProtegida>
              <PaginaDashboardPorRol />
            </RutaProtegida>
          }
        />
        <Route
          path="/usuarios"
          element={
            <RutaProtegida rolesPermitidos={[ROLES.ADMIN]}>
              <PaginaUsuarios />
            </RutaProtegida>
          }
        />
        <Route
          path="/analitica"
          element={
            <RutaProtegida rolesPermitidos={[ROLES.ADMIN, ROLES.DOCENTE, ROLES.ESTUDIANTE]}>
              <PaginaAnaliticaPorRol />
            </RutaProtegida>
          }
        />
        <Route
          path="/analitica/curso/:cursoId"
          element={
            <RutaProtegida rolesPermitidos={[ROLES.ESTUDIANTE]}>
              <VistaAvanceCurso />
            </RutaProtegida>
          }
        />
        <Route
          path="/mis-cursos"
          element={
            <RutaProtegida rolesPermitidos={[ROLES.DOCENTE, ROLES.ESTUDIANTE]}>
              <PaginaCursosPorRol />
            </RutaProtegida>
          }
        />
        <Route
          path="/mis-cursos/:cursoId/examenes/:examenId/rendir"
          element={
            <RutaProtegida rolesPermitidos={[ROLES.ESTUDIANTE]}>
              <PaginaRendirExamen />
            </RutaProtegida>
          }
        />
        <Route
          path="/mis-cursos/:id/examenes"
          element={
            <RutaProtegida rolesPermitidos={[ROLES.DOCENTE, ROLES.ESTUDIANTE]}>
              <PaginaExamenesCursoPorRol />
            </RutaProtegida>
          }
        />
      </Routes>
    </Layout>
  )
}

// Componente exportado: punto de entrada del sistema de rutas.
// Envuelve todo en BrowserRouter (enrutado del lado del cliente),
// ProveedorAuth (contexto de autenticación) y Toaster (notificaciones).
export function Enrutador() {
  return (
    <BrowserRouter>
      <ProveedorAuth>
        <Routes>
          <Route path="/iniciar-sesion" element={<PaginaLogin />} />
          <Route path="/*" element={<RutasPrivadas />} />
        </Routes>
        <Toaster richColors position="top-right" />
      </ProveedorAuth>
    </BrowserRouter>
  )
}

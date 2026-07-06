/**
 * CargaYa — App root component
 *
 * Punto de entrada de la aplicación React.
 * Solo monta el router; los providers globales
 * (QueryClient, ThemeProvider, etc.) se agregan aquí
 * conforme se necesiten en sprints posteriores.
 */

import AppRouter from '@/router'
import './index.css'

function App() {
  return <AppRouter />
}

export default App

/**
 * CargaYa — Barrel export para componentes comunes
 *
 * Re-exporta todos los componentes comunes desde un único punto.
 * Esto permite imports limpios:
 *   import { Button, Input, Badge } from '@/components/common'
 *
 * Nuevos componentes se agregan aquí conforme se crean en sprints futuros.
 */

export { default as Button } from './Button'
export { default as Input } from './Input'
export { default as Alert } from './Alert'
export { default as RouteMap } from './RouteMap'
export { default as StarRating } from './StarRating'


/**
 * CargaYa — DeleteConfirmModal
 *
 * Modal de confirmación antes de cancelar una carga.
 * Muestra el origen y destino de la carga a cancelar.
 */

import React from 'react'
import type { Carga } from '@/types'
import { Button } from '@/components/common'

interface DeleteConfirmModalProps {
  carga:      Carga | null
  isDeleting: boolean
  onConfirm:  () => void
  onCancel:   () => void
}

const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  carga,
  isDeleting,
  onConfirm,
  onCancel,
}) => {
  if (!carga) return null

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      {/* Card — evita que el click en el card cierre el modal */}
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon */}
        <div className="flex items-center justify-center w-14 h-14 rounded-full bg-red-100 mx-auto">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-600">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
            <path d="M10 11v6M14 11v6M9 6V4h6v2"/>
          </svg>
        </div>

        {/* Title */}
        <div className="text-center">
          <h2 id="delete-modal-title" className="text-lg font-bold text-neutral-900">
            ¿Cancelar esta carga?
          </h2>
          <p className="text-sm text-neutral-500 mt-1">
            La carga de{' '}
            <strong className="text-neutral-700">{carga.origen}</strong>
            {' '}→{' '}
            <strong className="text-neutral-700">{carga.destino}</strong>
            {' '}pasará a estado <span className="text-red-600 font-semibold">cancelada</span>.
          </p>
          <p className="text-xs text-neutral-400 mt-2">
            Esta acción no puede revertirse.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <Button
            variant="ghost"
            size="md"
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1"
            id="delete-modal-cancel"
          >
            Volver
          </Button>
          <button
            id="delete-modal-confirm"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold
              bg-red-600 text-white hover:bg-red-700 transition-colors
              disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isDeleting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Cancelando...
              </>
            ) : (
              'Sí, cancelar carga'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteConfirmModal

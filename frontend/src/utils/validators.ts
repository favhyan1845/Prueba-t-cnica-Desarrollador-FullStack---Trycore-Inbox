import { VALIDATION_LIMITS } from '../constants/evm.constants';
import { CreateActivityPayload, CreateProjectPayload } from '../types/evm.types';

export interface ActivityFormInput {
  name: string;
  bac: string;
  plannedProgress: string;
  actualProgress: string;
  actualCost: string;
}

export interface ProjectFormInput {
  name: string;
  description: string;
}

export type ValidationResult<T> = { valid: true; data: T } | { valid: false; error: string };

export function validateProjectForm(
  input: ProjectFormInput,
): ValidationResult<CreateProjectPayload> {
  const trimmedName = input.name.trim();
  const trimmedDesc = input.description.trim();

  if (trimmedName.length < VALIDATION_LIMITS.NAME_MIN_LENGTH) {
    return {
      valid: false,
      error: `El nombre del proyecto debe tener al menos ${VALIDATION_LIMITS.NAME_MIN_LENGTH} caracteres.`,
    };
  }

  if (trimmedName.length > VALIDATION_LIMITS.NAME_MAX_LENGTH) {
    return {
      valid: false,
      error: `El nombre del proyecto no puede superar ${VALIDATION_LIMITS.NAME_MAX_LENGTH} caracteres.`,
    };
  }

  if (trimmedDesc.length > VALIDATION_LIMITS.DESCRIPTION_MAX_LENGTH) {
    return {
      valid: false,
      error: `La descripción no puede superar ${VALIDATION_LIMITS.DESCRIPTION_MAX_LENGTH} caracteres.`,
    };
  }

  return {
    valid: true,
    data: {
      name: trimmedName,
      description: trimmedDesc,
    },
  };
}

export function validateActivityForm(
  input: ActivityFormInput,
): ValidationResult<CreateActivityPayload> {
  const trimmedName = input.name.trim();
  if (trimmedName.length < VALIDATION_LIMITS.NAME_MIN_LENGTH) {
    return {
      valid: false,
      error: `El nombre de la actividad debe tener al menos ${VALIDATION_LIMITS.NAME_MIN_LENGTH} caracteres.`,
    };
  }

  const bac = parseFiniteNumber(input.bac);
  if (bac === null || bac < VALIDATION_LIMITS.AMOUNT_MIN) {
    return { valid: false, error: 'El presupuesto (BAC) debe ser un número mayor o igual a 0.' };
  }

  const plannedProgress = parseFiniteNumber(input.plannedProgress);
  if (
    plannedProgress === null ||
    plannedProgress < VALIDATION_LIMITS.PERCENT_MIN ||
    plannedProgress > VALIDATION_LIMITS.PERCENT_MAX
  ) {
    return {
      valid: false,
      error: 'El porcentaje de avance planificado debe estar entre 0 y 100.',
    };
  }

  const actualProgress = parseFiniteNumber(input.actualProgress);
  if (
    actualProgress === null ||
    actualProgress < VALIDATION_LIMITS.PERCENT_MIN ||
    actualProgress > VALIDATION_LIMITS.PERCENT_MAX
  ) {
    return {
      valid: false,
      error: 'El porcentaje de avance real debe estar entre 0 y 100.',
    };
  }

  const actualCost = parseFiniteNumber(input.actualCost);
  if (actualCost === null || actualCost < VALIDATION_LIMITS.AMOUNT_MIN) {
    return {
      valid: false,
      error: 'El costo real (AC) debe ser un número mayor o igual a 0.',
    };
  }

  return {
    valid: true,
    data: {
      name: trimmedName,
      bac: roundTwo(bac),
      plannedProgress: roundTwo(plannedProgress),
      actualProgress: roundTwo(actualProgress),
      actualCost: roundTwo(actualCost),
    },
  };
}

function parseFiniteNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function roundTwo(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

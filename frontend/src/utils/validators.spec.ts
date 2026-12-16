import { validateActivityForm, validateProjectForm } from './validators';

describe('validators', () => {
  describe('validateProjectForm', () => {
    it('should validate and trim a valid project payload', () => {
      const result = validateProjectForm({
        name: '  Proyecto Trycore  ',
        description: '  Control EVM  ',
      });
      expect(result).toEqual({
        valid: true,
        data: { name: 'Proyecto Trycore', description: 'Control EVM' },
      });
    });

    it('should reject short project names', () => {
      const result = validateProjectForm({ name: 'A', description: '' });
      expect(result.valid).toBe(false);
    });
  });

  describe('validateActivityForm', () => {
    it('should parse and validate valid activity inputs', () => {
      const result = validateActivityForm({
        name: '  API NestJS ',
        bac: '20000',
        plannedProgress: '80',
        actualProgress: '60',
        actualCost: '15000',
      });
      expect(result).toEqual({
        valid: true,
        data: {
          name: 'API NestJS',
          bac: 20000,
          plannedProgress: 80,
          actualProgress: 60,
          actualCost: 15000,
        },
      });
    });

    it('should reject progress above 100 or negative BAC/AC', () => {
      expect(
        validateActivityForm({
          name: 'Task',
          bac: '-1',
          plannedProgress: '50',
          actualProgress: '50',
          actualCost: '100',
        }).valid,
      ).toBe(false);

      expect(
        validateActivityForm({
          name: 'Task',
          bac: '1000',
          plannedProgress: '110',
          actualProgress: '50',
          actualCost: '100',
        }).valid,
      ).toBe(false);
    });
  });
});

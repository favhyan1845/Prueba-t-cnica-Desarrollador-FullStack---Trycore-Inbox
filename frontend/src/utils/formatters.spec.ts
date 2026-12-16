import {
  formatCompactCurrency,
  formatCurrency,
  formatIndex,
  formatPercentage,
  truncateLabel,
} from './formatters';

describe('formatters', () => {
  it('should format positive, negative, zero, and null currency values', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50');
    expect(formatCurrency(-1500)).toBe('-$1,500.00');
    expect(formatCurrency(0)).toBe('$0.00');
    expect(formatCurrency(null)).toBe('N/A');
  });

  it('should format compact currency values for chart axis labels', () => {
    expect(formatCompactCurrency(500)).toBe('$500');
    expect(formatCompactCurrency(15000)).toBe('$15.0k');
    expect(formatCompactCurrency(2500000)).toBe('$2.5M');
  });

  it('should format EVM indices to 4 decimals (including meaningful 0) or N/A for null', () => {
    expect(formatIndex(0.947368)).toBe('0.9474');
    expect(formatIndex(1)).toBe('1.0000');
    expect(formatIndex(0)).toBe('0.0000');
    expect(formatIndex(null)).toBe('N/A');
  });

  it('should format percentage and truncate long labels', () => {
    expect(formatPercentage(60)).toBe('60%');
    expect(truncateLabel('Short', 12)).toBe('Short');
    expect(truncateLabel('Arquitectura y Base de Datos', 10)).toBe('Arquitect…');
  });
});


import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  const dueDate = new Date('2026-12-10T12:00:00Z');

  it('should return zero for an on-time return', () => {
    const returnDate = new Date('2026-12-10T12:00:00Z');

    expect(calculateFine(dueDate, returnDate, 5)).toBe(0);
  });

  it('should calculate fines for a late return', () => {
    const returnDate = new Date('2026-12-13T12:00:00Z');

    expect(calculateFine(dueDate, returnDate, 5)).toBe(15);
  });
});

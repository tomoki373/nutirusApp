export class Amount {
  constructor(readonly value: number, readonly unit: string) {
    if (!Number.isFinite(value) || value < 0) {
      throw new Error('Amount must be a non-negative number');
    }
    if (!unit || unit.trim().length === 0) {
      throw new Error('Amount unit must not be empty');
    }
  }
}

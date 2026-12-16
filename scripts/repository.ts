// scripts/repository.ts — Dərs 12 · bir class, id-si olan hər resurs üçün

export class Repository<T extends { id: number }> {
  readonly items: T[];

  constructor(items: T[]) {
    this.items = items;
  }

  findById(id: number): T | null {
    return this.items.find((item) => item.id === id) ?? null;
  }
}

export type ClassGroupId = 'g1' | 'g2' | 'g3';

export type ClassGroupLabel =
  | 'Class Group 1 (Ages 2-5)'
  | 'Class Group 2 (Ages 6-12)'
  | 'Class Group 3 (Ages 13-18)';

export interface ClassGroupDef {
  id: ClassGroupId;
  name: string;
  min: number;
  max: number;
  ages: string;
  short: string;
  shortAm: string;
  label: ClassGroupLabel;
  labelAm: string;
}

export const CLASS_GROUPS: ClassGroupDef[] = [
  {
    id: 'g1',
    name: '1',
    min: 2,
    max: 5,
    ages: '2-5',
    short: 'Class Group 1 (2-5)',
    shortAm: 'የክፍል ምድብ 1 (2-5 ዓመት)',
    label: 'Class Group 1 (Ages 2-5)',
    labelAm: 'የክፍል ምድብ 1 (ከ2-5 ዓመት)',
  },
  {
    id: 'g2',
    name: '2',
    min: 6,
    max: 12,
    ages: '6-12',
    short: 'Class Group 2 (6-12)',
    shortAm: 'የክፍል ምድብ 2 (6-12 ዓመት)',
    label: 'Class Group 2 (Ages 6-12)',
    labelAm: 'የክፍል ምድብ 2 (ከ6-12 ዓመት)',
  },
  {
    id: 'g3',
    name: '3',
    min: 13,
    max: 18,
    ages: '13-18',
    short: 'Class Group 3 (13-18)',
    shortAm: 'የክፍል ምድብ 3 (13-18 ዓመት)',
    label: 'Class Group 3 (Ages 13-18)',
    labelAm: 'የክፍል ምድብ 3 (ከ13-18 ዓመት)',
  },
];

export const classGroupOf = (age?: number | null): ClassGroupDef | null =>
  age == null || Number.isNaN(age) ? null : (CLASS_GROUPS.find((g) => age >= g.min && age <= g.max) ?? null);
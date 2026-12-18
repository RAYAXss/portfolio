export interface Experience {
  id: number;
  title: string;
  company: string;
  period: string;
  start: string; // 'YYYY-MM'
  end?: string;  // 'YYYY-MM', absent = en cours
  website?: string;
  contractType: string;
  description: string;
  responsibilities: string[];
}

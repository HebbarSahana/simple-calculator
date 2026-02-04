
export type Operator = '+' | '-' | '*' | '/' | null;

export interface CalcState {
  currentValue: string;
  previousValue: string | null;
  operator: Operator;
  isNewEntry: boolean;
}

export interface HistoryItem {
  expression: string;
  result: string;
  timestamp: number;
}

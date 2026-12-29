export type BudgetExpense = { amount: number };

export type TripBudgetSummary = {
  total: number;
  perPerson: number;
  limit: number | null;
  remaining: number | null;
  isOverBudget: boolean;
  progress: number;
};

export function summarizeTripBudget(expenses: readonly BudgetExpense[], budgetInput: string | number, travellerInput: string | number): TripBudgetSummary {
  const total = expenses.reduce((sum, expense) => sum + (Number.isFinite(expense.amount) && expense.amount > 0 ? expense.amount : 0), 0);
  const parsedLimit = Number(budgetInput);
  const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : null;
  const parsedTravellers = Math.floor(Number(travellerInput));
  const travellers = Number.isFinite(parsedTravellers) ? Math.max(1, Math.min(50, parsedTravellers)) : 1;
  const remaining = limit === null ? null : limit - total;
  return { total, perPerson: total / travellers, limit, remaining, isOverBudget: remaining !== null && remaining < 0, progress: limit === null ? 0 : Math.min(100, total / limit * 100) };
}

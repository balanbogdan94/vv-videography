export const errorMessage = (error: unknown): string =>
  error instanceof Error
    ? error.message
    : "Operația nu a putut fi încheiată. Reîncearcă.";

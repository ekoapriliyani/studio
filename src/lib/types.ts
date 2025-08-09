import { z } from "zod";

export const transactionFormSchema = z.object({
  type: z.enum(["Income", "Expense"], {
    required_error: "Please select a transaction type.",
  }),
  amount: z.coerce.number().positive({ message: "Please enter a positive amount." }),
  date: z.date({
    required_error: "A date is required.",
  }),
  description: z.string().min(2, {
    message: "Description must be at least 2 characters.",
  }),
});

export type Transaction = z.infer<typeof transactionFormSchema> & {
    id: string;
    userId: string;
};

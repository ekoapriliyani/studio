"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import type * as z from "zod"
import { format } from "date-fns"
import { CalendarIcon, Upload } from "lucide-react"
import React from "react"

import { cn } from "@/lib/utils"
import { transactionFormSchema, type Transaction } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { extractTotal } from "@/ai/flows/extract-total-flow"

type TransactionFormProps = {
  addTransaction: (transaction: Omit<Transaction, 'id' | 'userId'>) => Promise<void>;
}

export function TransactionForm({ addTransaction }: TransactionFormProps) {
  const { toast } = useToast();
  const [isExtracting, setIsExtracting] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof transactionFormSchema>>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      type: "Expense",
      amount: 0,
      description: "",
      date: new Date(),
    },
  });

  async function onSubmit(values: z.infer<typeof transactionFormSchema>) {
    await addTransaction(values);
    toast({
      title: "Success!",
      description: "Your transaction has been saved.",
    });
    form.reset();
    form.setValue("date", new Date());
    form.setValue("amount", 0);
    form.setValue("type", "Expense");
    form.setValue("description", "");
  }

  const handleReceiptUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const receiptDataUri = reader.result as string;
        try {
          const { total } = await extractTotal({ receiptDataUri });
          form.setValue("amount", total);
           toast({
            title: "Success!",
            description: `Extracted total: ${total}. Please fill in the rest of the details.`,
          });
        } catch (e) {
            console.error(e);
            toast({
              title: "Error extracting total",
              description: "Could not extract the total from the receipt. Please enter it manually.",
              variant: "destructive",
            });
        } finally {
            setIsExtracting(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to process receipt.",
        variant: "destructive",
      });
      setIsExtracting(false);
    }
  };


  return (
    <Tabs defaultValue="manual">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="manual">Manual Entry</TabsTrigger>
        <TabsTrigger value="receipt">Upload Receipt</TabsTrigger>
      </TabsList>
      <TabsContent value="manual">
        <Card>
            <CardContent className="pt-6">
                <TransactionFormFields form={form} onSubmit={onSubmit} />
            </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="receipt">
        <Card>
             <CardContent className="pt-6">
                <div className="flex flex-col items-center justify-center space-y-4 p-8 border-dashed border-2 border-muted-foreground/50 rounded-lg">
                    <input 
                        type="file" 
                        accept="image/*" 
                        ref={fileInputRef} 
                        onChange={handleReceiptUpload} 
                        className="hidden" 
                    />
                    <Button onClick={() => fileInputRef.current?.click()} disabled={isExtracting}>
                        <Upload className="mr-2 h-4 w-4" />
                        {isExtracting ? 'Extracting...' : 'Upload Receipt'}
                    </Button>
                    <p className="text-sm text-muted-foreground">The AI will find the total for you.</p>
                </div>
                <TransactionFormFields form={form} onSubmit={onSubmit} />
             </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}

function TransactionFormFields({ form, onSubmit }: { form: any, onSubmit: any }) {
    return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
        <div className="grid md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Transaction Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a transaction type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Income">Income</SelectItem>
                    <SelectItem value="Expense">Expense</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="100.00" {...field} step="0.01" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) =>
                        date > new Date() || date < new Date("1900-01-01")
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description / Notes</FormLabel>
                <FormControl>
                  <Textarea placeholder="e.g., Groceries, Salary..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        <Button type="submit" className="w-full">Save Transaction</Button>
      </form>
    </Form>
    );
}

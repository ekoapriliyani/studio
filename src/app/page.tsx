"use client";

import { useState, useEffect } from 'react';
import { TransactionForm } from '@/components/transaction-form';
import { TransactionsTable } from '@/components/transactions-table';
import type { Transaction } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
      const storedTransactions = localStorage.getItem("transactions");
      if (storedTransactions) {
        const parsed = JSON.parse(storedTransactions, (key, value) => {
          if (key === 'date') return new Date(value);
          return value;
        });
        setTransactions(parsed);
      }
    } catch (error) {
      console.error("Failed to parse transactions from localStorage", error);
    }
  }, []);

  useEffect(() => {
    if (isClient) {
      localStorage.setItem("transactions", JSON.stringify(transactions));
    }
  }, [transactions, isClient]);

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...transaction, id: crypto.randomUUID() };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="py-8">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-4xl font-bold text-center text-foreground">
            Wallet Watcher
          </h1>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 pb-12">
        <div className="grid gap-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Add a new transaction</CardTitle>
            </CardHeader>
            <CardContent>
              <TransactionForm addTransaction={addTransaction} />
            </CardContent>
          </Card>
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <TransactionsTable transactions={transactions} />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

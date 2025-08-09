"use client";

import { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { TransactionForm } from '@/components/transaction-form';
import { TransactionsTable } from '@/components/transactions-table';
import type { Transaction } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";


export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const q = query(collection(db, "transactions"), orderBy("date", "desc"));
        const querySnapshot = await getDocs(q);
        const transactionsData = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            date: data.date.toDate(), // Convert Firestore Timestamp to Date
          } as Transaction;
        });
        setTransactions(transactionsData);
      } catch (error) {
        console.error("Error fetching transactions: ", error);
        toast({
          title: "Error",
          description: "Failed to fetch transactions.",
          variant: "destructive",
        });
      }
    };

    fetchTransactions();
  }, [toast]);

  const addTransaction = async (transaction: Omit<Transaction, 'id'>) => {
    try {
      const docRef = await addDoc(collection(db, "transactions"), transaction);
      const newTransaction = { ...transaction, id: docRef.id };
      setTransactions(prev => [newTransaction, ...prev]);
    } catch (error) {
       console.error("Error adding transaction: ", error);
       toast({
        title: "Error",
        description: "Failed to save transaction.",
        variant: "destructive",
      });
    }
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

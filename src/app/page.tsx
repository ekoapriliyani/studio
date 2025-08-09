
"use client";

import { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, query, where } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { TransactionForm } from '@/components/transaction-form';
import { TransactionsTable } from '@/components/transactions-table';
import type { Transaction } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        router.push('/login');
      }
    });
    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    const fetchTransactions = async () => {
      if (!user) return;
      try {
        const q = query(
          collection(db, "transactions"),
          where("userId", "==", user.uid)
        );
        const querySnapshot = await getDocs(q);
        const transactionsData = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            date: data.date.toDate(),
          } as Transaction;
        });
        // Sort transactions by date client-side
        transactionsData.sort((a, b) => b.date.getTime() - a.date.getTime());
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

    if (user) {
      fetchTransactions();
    }
  }, [user, toast]);

  const addTransaction = async (transaction: Omit<Transaction, 'id' | 'userId'>) => {
    if (!user) {
      toast({ title: "Error", description: "You must be logged in.", variant: "destructive" });
      return;
    }
    try {
      const transactionWithUser = { ...transaction, userId: user.uid };
      const docRef = await addDoc(collection(db, "transactions"), transactionWithUser);
      const newTransaction = { ...transactionWithUser, id: docRef.id, date: transaction.date };
      
      // Add and re-sort
      setTransactions(prev => {
        const updatedTransactions = [newTransaction, ...prev];
        updatedTransactions.sort((a, b) => b.date.getTime() - a.date.getTime());
        return updatedTransactions;
      });

    } catch (error) {
       console.error("Error adding transaction: ", error);
       toast({
        title: "Error",
        description: "Failed to save transaction.",
        variant: "destructive",
      });
    }
  };
  
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to sign out.',
        variant: 'destructive',
      });
    }
  };

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center bg-background">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="py-8">
        <div className="max-w-4xl mx-auto px-4 flex justify-between items-center">
          <h1 className="text-4xl font-bold text-foreground">
            Wallet Watcher
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user.email}</span>
            <Button variant="outline" onClick={handleSignOut}>Sign Out</Button>
          </div>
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

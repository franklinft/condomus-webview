"use client";

import Link from "next/link";
import { Plus, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { AuthGuard } from "src/shared/components/auth-guard/auth-guard";
import { OperationalGuard } from "src/shared/components/operational-guard/operational-guard";
import { HeaderComponent } from "src/shared/components/header/header";
import FooterComponent from "src/shared/components/footer/footer";
import { BalanceSummary } from "src/domain/balance/components/balance-summary";
import { TransactionList } from "src/domain/balance/components/transaction-list";
import { UpcomingBills } from "src/domain/balance/components/upcoming-bills";
import {
    balancePeriods,
    mockTransactions,
    mockUpcomingBills,
    BalancePeriod,
} from "src/domain/balance/data/balance";

export default function BalancePage() {
    const [period, setPeriod] = useState<BalancePeriod>("Este mês");
    const income = mockTransactions
        .filter((transaction) => transaction.type === "income")
        .reduce((total, transaction) => total + transaction.amount, 0);
    const expenses = mockTransactions
        .filter((transaction) => transaction.type === "expense")
        .reduce((total, transaction) => total + transaction.amount, 0);

    return (
        <AuthGuard>
            <OperationalGuard>
                <HeaderComponent />
                <main className="mt-24 overflow-x-hidden px-5 pb-32 sm:px-5 lg:px-8">
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
                                Gestão financeira
                            </p>
                            <h1 className="mt-1 text-3xl font-bold text-slate-950">
                                Balanço
                            </h1>
                            <p className="mt-2 max-w-xl text-slate-500">
                                Acompanhe o caixa do condomínio e mantenha as
                                contas sob controle.
                            </p>
                        </div>
                        <Link
                            href="/balance/new"
                            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-900 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-100"
                        >
                            <Plus size={18} />
                            Lançar movimentação
                        </Link>
                    </div>

                    <div className="mb-5 flex flex-row flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-3 shadow-sm">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                            <SlidersHorizontal size={18} className="text-blue-700" />
                            Período de análise
                        </div>
                        <div className="flex flex-row flex-wrap gap-2">
                            {balancePeriods.map((option) => (
                                <button
                                    key={option}
                                    type="button"
                                    onClick={() => setPeriod(option)}
                                    aria-pressed={period === option}
                                    className={`rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                                        period === option
                                            ? "bg-blue-900 text-white"
                                            : "bg-slate-50 text-slate-600 hover:bg-blue-50"
                                    }`}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    </div>

                    <BalanceSummary
                        balance={income - expenses}
                        income={income}
                        expenses={expenses}
                    />

                    <div className="mt-5 flex flex-row flex-wrap gap-5">
                        <div className="min-w-0 flex-1 basis-full lg:basis-[calc(58%-0.625rem)]">
                            <TransactionList transactions={mockTransactions} />
                        </div>
                        <div className="min-w-0 flex-1 basis-full lg:basis-[calc(42%-0.625rem)]">
                            <UpcomingBills bills={mockUpcomingBills} />
                        </div>
                    </div>
                </main>
                <FooterComponent />
            </OperationalGuard>
        </AuthGuard>
    );
}

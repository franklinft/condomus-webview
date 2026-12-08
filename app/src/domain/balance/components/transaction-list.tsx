import { ArrowDownLeft, ArrowUpRight, ReceiptText } from "lucide-react";
import {
    BalanceTransaction,
    formatCurrency,
} from "src/domain/balance/data/balance";

type TransactionListProps = {
    transactions: BalanceTransaction[];
};

export function TransactionList({ transactions }: TransactionListProps) {
    return (
        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Histórico
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-slate-950">
                        Movimentações recentes
                    </h2>
                </div>
                <ReceiptText className="text-slate-400" size={22} />
            </div>

            {transactions.length === 0 ? (
                <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-center text-sm text-slate-500">
                    Nenhuma movimentação neste período.
                </div>
            ) : (
                <ul className="mt-5 divide-y divide-slate-100">
                    {transactions.map((transaction) => {
                        const isIncome = transaction.type === "income";
                        const Icon = isIncome ? ArrowDownLeft : ArrowUpRight;

                        return (
                            <li
                                key={transaction.id}
                                className="flex min-w-0 items-center gap-3 py-3 first:pt-0 last:pb-0"
                            >
                                <span
                                    className={`shrink-0 rounded-2xl p-2 ${
                                        isIncome
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "bg-amber-50 text-amber-700"
                                    }`}
                                >
                                    <Icon size={18} />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-bold text-slate-900">
                                        {transaction.description}
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        {transaction.category} · {transaction.date}
                                    </p>
                                </div>
                                <strong
                                    className={`shrink-0 text-sm ${
                                        isIncome
                                            ? "text-emerald-700"
                                            : "text-slate-900"
                                    }`}
                                >
                                    {isIncome ? "+" : "-"}{" "}
                                    {formatCurrency(transaction.amount)}
                                </strong>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}

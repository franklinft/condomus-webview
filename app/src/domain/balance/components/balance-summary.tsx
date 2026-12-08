import { ArrowDownLeft, ArrowUpRight, WalletCards } from "lucide-react";
import { formatCurrency } from "src/domain/balance/data/balance";

type BalanceSummaryProps = {
    balance: number;
    income: number;
    expenses: number;
};

export function BalanceSummary({
    balance,
    income,
    expenses,
}: BalanceSummaryProps) {
    const items = [
        {
            label: "Saldo atual",
            value: balance,
            icon: WalletCards,
            className: "border-blue-200 bg-blue-50 text-blue-900",
            iconClassName: "bg-blue-100 text-blue-700",
        },
        {
            label: "Entradas",
            value: income,
            icon: ArrowDownLeft,
            className: "border-emerald-200 bg-emerald-50 text-emerald-950",
            iconClassName: "bg-emerald-100 text-emerald-700",
        },
        {
            label: "Saídas",
            value: expenses,
            icon: ArrowUpRight,
            className: "border-amber-200 bg-amber-50 text-amber-950",
            iconClassName: "bg-amber-100 text-amber-700",
        },
    ];

    return (
        <div className="flex flex-row flex-wrap gap-3">
            {items.map(({ label, value, icon: Icon, className, iconClassName }) => (
                <article
                    key={label}
                    className={`min-w-[10rem] flex-1 rounded-3xl border p-4 ${className}`}
                >
                    <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold">{label}</p>
                        <span className={`rounded-2xl p-2 ${iconClassName}`}>
                            <Icon size={18} />
                        </span>
                    </div>
                    <p className="mt-5 text-2xl font-black tracking-tight">
                        {formatCurrency(value)}
                    </p>
                </article>
            ))}
        </div>
    );
}

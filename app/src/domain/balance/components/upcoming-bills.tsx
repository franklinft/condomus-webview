import { CalendarClock, ChevronRight } from "lucide-react";
import {
    formatCurrency,
    UpcomingBill,
} from "src/domain/balance/data/balance";

type UpcomingBillsProps = {
    bills: UpcomingBill[];
};

export function UpcomingBills({ bills }: UpcomingBillsProps) {
    return (
        <section className="rounded-3xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
            <div className="flex items-start gap-3">
                <span className="rounded-2xl bg-amber-100 p-2 text-amber-700">
                    <CalendarClock size={20} />
                </span>
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                        Atenção
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-amber-950">
                        Próximos compromissos
                    </h2>
                </div>
            </div>
            <ul className="mt-4 space-y-3">
                {bills.map((bill) => (
                    <li
                        key={bill.id}
                        className="flex items-center gap-3 rounded-2xl bg-white/70 p-3"
                    >
                        <div className="min-w-0 flex-1">
                            <p className="truncate font-bold text-slate-900">
                                {bill.description}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Vence em {bill.dueDate}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-bold text-slate-900">
                                {formatCurrency(bill.amount)}
                            </p>
                            <ChevronRight
                                className="ml-auto mt-1 text-amber-600"
                                size={16}
                            />
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

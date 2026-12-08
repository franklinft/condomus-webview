"use client";

import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { AuthGuard } from "src/shared/components/auth-guard/auth-guard";
import { OperationalGuard } from "src/shared/components/operational-guard/operational-guard";
import { HeaderComponent } from "src/shared/components/header/header";
import FooterComponent from "src/shared/components/footer/footer";
import { TransactionType } from "src/domain/balance/data/balance";

export default function NewBalanceTransactionPage() {
    const [type, setType] = useState<TransactionType>("expense");
    const [submitted, setSubmitted] = useState(false);

    if (submitted) {
        return (
            <AuthGuard>
                <OperationalGuard>
                    <HeaderComponent />
                    <main className="mt-24 flex min-h-[calc(100dvh-11rem)] items-center justify-center overflow-x-hidden px-5 pb-32 sm:px-5 lg:px-8">
                        <section className="w-full max-w-lg rounded-3xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                            <CheckCircle2
                                className="mx-auto text-emerald-700"
                                size={40}
                            />
                            <h1 className="mt-4 text-2xl font-bold text-emerald-950">
                                Movimentação registrada
                            </h1>
                            <p className="mt-2 text-sm text-emerald-800">
                                O lançamento foi simulado e já está pronto para
                                aparecer no balanço.
                            </p>
                            <Link
                                href="/balance"
                                className="mt-6 inline-flex rounded-2xl bg-blue-900 px-5 py-3 font-bold text-white hover:bg-blue-800"
                            >
                                Voltar ao balanço
                            </Link>
                        </section>
                    </main>
                    <FooterComponent />
                </OperationalGuard>
            </AuthGuard>
        );
    }

    return (
        <AuthGuard>
            <OperationalGuard>
                <HeaderComponent />
                <main className="mt-24 overflow-x-hidden px-5 pb-32 sm:px-5 lg:px-8">
                    <div className="mb-6">
                        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
                            Gestão financeira
                        </p>
                        <h1 className="mt-1 text-3xl font-bold text-slate-950">
                            Nova movimentação
                        </h1>
                        <p className="mt-2 text-slate-500">
                            Registre uma entrada ou saída do condomínio.
                        </p>
                    </div>

                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            setSubmitted(true);
                        }}
                        className="max-w-2xl rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
                    >
                        <fieldset>
                            <legend className="text-sm font-bold text-slate-700">
                                Tipo de movimentação
                            </legend>
                            <div className="mt-3 flex flex-row flex-wrap gap-3">
                                {[
                                    {
                                        value: "income" as const,
                                        label: "Entrada",
                                        Icon: ArrowDownLeft,
                                    },
                                    {
                                        value: "expense" as const,
                                        label: "Saída",
                                        Icon: ArrowUpRight,
                                    },
                                ].map(({ value, label, Icon }) => (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => setType(value)}
                                        aria-pressed={type === value}
                                        className={`flex min-w-[9rem] flex-1 items-center justify-center gap-2 rounded-2xl border p-3 font-bold transition-colors ${
                                            type === value
                                                ? value === "income"
                                                    ? "border-emerald-400 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-100"
                                                    : "border-amber-400 bg-amber-50 text-amber-800 ring-2 ring-amber-100"
                                                : "border-slate-200 text-slate-600 hover:bg-slate-50"
                                        }`}
                                    >
                                        <Icon size={20} />
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </fieldset>

                        <div className="mt-6 grid gap-5 sm:grid-cols-2">
                            <label className="text-sm font-bold text-slate-700 sm:col-span-2">
                                Descrição
                                <input
                                    required
                                    type="text"
                                    placeholder="Ex: Manutenção da piscina"
                                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 font-normal text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                                />
                            </label>
                            <label className="text-sm font-bold text-slate-700">
                                Categoria
                                <select
                                    required
                                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 font-normal text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                                >
                                    <option value="">Selecione</option>
                                    <option>Contas</option>
                                    <option>Manutenção</option>
                                    <option>Receitas</option>
                                    <option>Pessoal</option>
                                    <option>Outros</option>
                                </select>
                            </label>
                            <label className="text-sm font-bold text-slate-700">
                                Valor
                                <input
                                    required
                                    min="0.01"
                                    step="0.01"
                                    type="number"
                                    placeholder="0,00"
                                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 font-normal text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                                />
                            </label>
                            <label className="text-sm font-bold text-slate-700">
                                Data
                                <input
                                    required
                                    type="date"
                                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 font-normal text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                                />
                            </label>
                            <label className="text-sm font-bold text-slate-700">
                                Observações{" "}
                                <span className="font-normal text-slate-400">
                                    (opcional)
                                </span>
                                <textarea
                                    rows={2}
                                    className="mt-2 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-3 font-normal text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                                />
                            </label>
                        </div>

                        <button
                            type="submit"
                            className="mt-6 w-full rounded-2xl bg-blue-900 py-3.5 font-bold text-white transition-colors hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-100"
                        >
                            Salvar movimentação
                        </button>
                    </form>
                </main>
                <FooterComponent />
            </OperationalGuard>
        </AuthGuard>
    );
}

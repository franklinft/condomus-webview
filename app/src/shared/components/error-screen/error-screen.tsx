"use client";

import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import Link from "next/link";

type ErrorScreenProps = {
    reset: () => void;
};

export function ErrorScreen({ reset }: ErrorScreenProps) {
    return (
        <main className="flex h-dvh flex-col overflow-hidden bg-white px-6 pb-8 pt-12 text-left">
            <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-start">
                <span className="mb-6 inline-flex text-red-600">
                    <AlertTriangle size={36} aria-hidden="true" />
                </span>
                <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950">
                    Algo deu errado
                </h1>
                <p className="mt-3 text-slate-600">
                    Não foi possível concluir esta operação. Tente novamente ou
                    volte para a tela inicial.
                </p>
            </div>
            <div className="mx-auto mt-8 flex w-full max-w-lg shrink-0 flex-col justify-start gap-3 sm:flex-row">
                <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-700 px-5 py-3 font-bold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200"
                >
                    <RefreshCw size={18} aria-hidden="true" />
                    Tentar novamente
                </button>
                <Link
                    href="/login"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 px-5 py-3 font-bold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-100"
                >
                    <Home size={18} aria-hidden="true" />
                    Ir para o login
                </Link>
            </div>
        </main>
    );
}

"use client";

import { AlertTriangle, LogIn, MessageCircle } from "lucide-react";
import Link from "next/link";

export default function IneligiblePage() {
    return (
        <main className="flex h-dvh flex-col overflow-hidden bg-white px-6 pb-8 pt-12 text-left">
            <div className="flex flex-1 flex-col justify-start">
                <div className="max-w-lg">
                    <span className="mb-6 inline-flex text-amber-600">
                        <AlertTriangle size={36} aria-hidden="true" />
                    </span>
                    <h1 className="text-3xl font-black tracking-tight text-slate-950">
                        Acesso temporariamente indisponível
                    </h1>
                    <p className="mt-3 text-slate-600">
                        O condomínio associado ao seu cadastro está inativo no
                        momento. Procure a administração para regularizar o acesso.
                    </p>
                </div>
            </div>
            <div className="mt-8 flex shrink-0 flex-col gap-3 sm:flex-row">
                <Link
                    href="/login"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-700 px-5 py-3 font-bold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200"
                >
                    <LogIn size={18} aria-hidden="true" />
                    Voltar para o login
                </Link>
                <a
                    href="mailto:suporte@condomus.com.br"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 px-5 py-3 font-bold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-100"
                >
                    <MessageCircle size={18} aria-hidden="true" />
                    Falar com a administração
                </a>
            </div>
        </main>
    );
}

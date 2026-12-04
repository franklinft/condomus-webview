"use client";

import { Home, LogOut, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import {
    clearAuthSession,
    getAuthSession,
    isPlatformAdmin,
} from "src/domain/auth/services/session";

type AdminGuardProps = {
    children: React.ReactNode;
};

const subscribeToAuthSession = () => () => undefined;

const hasAdminAccess = () => isPlatformAdmin(getAuthSession());

export function AdminGuard({ children }: AdminGuardProps) {
    const router = useRouter();
    const isAdmin = useSyncExternalStore(
        subscribeToAuthSession,
        hasAdminAccess,
        () => null,
    );

    useEffect(() => {
        if (isAdmin === false && getAuthSession() === null) {
            clearAuthSession();
            router.replace("/login");
        }
    }, [isAdmin, router]);

    if (isAdmin === null) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
                <p className="text-sm font-medium text-slate-500">
                    Verificando permissão...
                </p>
            </main>
        );
    }

    if (!isAdmin) {
        return (
            <main className="flex h-dvh flex-col overflow-hidden bg-white px-6 pb-8 pt-12 text-left">
                <section
                    aria-labelledby="restricted-access-title"
                    className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-start"
                >
                    <span className="mb-6 inline-flex text-amber-600">
                        <ShieldAlert aria-hidden="true" size={36} />
                    </span>
                    <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-700">
                        Permissão necessária
                    </p>
                    <h1
                        id="restricted-access-title"
                        className="mt-3 text-3xl font-black tracking-tight text-slate-950"
                    >
                        Acesso restrito
                    </h1>
                    <p className="mt-3 text-slate-600">
                        Esta área é exclusiva para administradores da
                        plataforma. Sua conta está autenticada, mas não possui
                        permissão para gerenciar condomínios.
                    </p>
                </section>
                <div className="mx-auto mt-8 flex w-full max-w-lg shrink-0 flex-col justify-start gap-3 sm:flex-row">
                    <button
                        type="button"
                        onClick={() => router.replace("/home")}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-700 px-5 py-3 font-bold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200"
                    >
                        <Home size={18} aria-hidden="true" />
                        Ir para o início
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            clearAuthSession();
                            router.replace("/login");
                        }}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 px-5 py-3 font-bold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-100"
                    >
                        <LogOut size={18} aria-hidden="true" />
                        Encerrar sessão
                    </button>
                </div>
            </main>
        );
    }

    return children;
}

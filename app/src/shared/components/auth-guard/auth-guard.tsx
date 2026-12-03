"use client";

import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import {
    clearAuthSession,
    getAuthSession,
} from "src/domain/auth/services/session";

type AuthGuardProps = {
    children: React.ReactNode;
};

const subscribeToAuthSession = () => () => undefined;

const hasValidAuthSession = () => {
    const session = getAuthSession();
    const expiresAt = session?.expiresAt
        ? new Date(session.expiresAt).getTime()
        : 0;

    return Boolean(session?.accessToken && expiresAt > Date.now());
};

export function AuthGuard({ children }: AuthGuardProps) {
    const router = useRouter();
    const isAuthorized = useSyncExternalStore(
        subscribeToAuthSession,
        hasValidAuthSession,
        () => null,
    );

    useEffect(() => {
        if (isAuthorized === false) {
            clearAuthSession();
            router.replace("/login");
        }
    }, [isAuthorized, router]);

    if (isAuthorized === null || !isAuthorized) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
                <p className="text-sm font-medium text-slate-500">
                    Verificando sessão...
                </p>
            </main>
        );
    }

    return children;
}

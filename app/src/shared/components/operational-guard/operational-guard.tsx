"use client";

import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import {
    getAuthSession,
    isPlatformAdmin,
} from "src/domain/auth/services/session";

type OperationalGuardProps = {
    children: React.ReactNode;
};

const subscribeToAuthSession = () => () => undefined;

const hasOperationalAccess = () => !isPlatformAdmin(getAuthSession());

export function OperationalGuard({ children }: OperationalGuardProps) {
    const router = useRouter();
    const hasAccess = useSyncExternalStore(
        subscribeToAuthSession,
        hasOperationalAccess,
        () => null,
    );

    useEffect(() => {
        if (hasAccess === false) {
            router.replace("/admin/tenants");
        }
    }, [hasAccess, router]);

    if (hasAccess === null || !hasAccess) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
                <p className="text-sm font-medium text-slate-500">
                    Redirecionando para a administração...
                </p>
            </main>
        );
    }

    return children;
}

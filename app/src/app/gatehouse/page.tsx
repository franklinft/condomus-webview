"use client";

import {
    Bell,
    CheckCircle2,
    Clock3,
    History,
    LockKeyholeOpen,
    UserRound,
} from "lucide-react";
import { useCallback, useEffect } from "react";
import { useService } from "src/shared/hooks/use-service";
import {
    attendGatehouseAlert,
    getGatehouseAlerts,
} from "src/domain/visitor-qr/services/invitations";
import { GatehouseAlert } from "src/domain/visitor-qr/data/invitation";
import { AuthGuard } from "src/shared/components/auth-guard/auth-guard";
import { OperationalGuard } from "src/shared/components/operational-guard/operational-guard";
import { HeaderComponent } from "src/shared/components/header/header";
import FooterComponent from "src/shared/components/footer/footer";
import {
    getAuthSession,
    isPlatformAdmin,
} from "src/domain/auth/services/session";

export default function GatehousePage() {
    const {
        fetch: fetchAlerts,
        result: alertsResult,
    } = useService(useCallback(() => getGatehouseAlerts(), []));
    const {
        fetch: fetchAttendAlert,
        result: attendResult,
    } = useService(
        useCallback(
            (alertId: string) => attendGatehouseAlert({ alertId }),
            [],
        ),
    );

    useEffect(() => {
        void fetchAlerts();
        const interval = window.setInterval(() => {
            void fetchAlerts();
        }, 3000);

        return () => window.clearInterval(interval);
    }, [fetchAlerts]);

    const alerts = alertsResult.data ?? [];
    const waitingAlerts = alerts.filter((alert) => alert.status === "waiting");
    const recentAlerts = alerts
        .filter((alert) => alert.status === "attended")
        .slice(0, 8);
    const session = getAuthSession();
    const canAccessGatehouse =
        isPlatformAdmin(session) || session?.role?.toLowerCase() === "porteiro";

    const handleAttend = (alert: GatehouseAlert) => {
        void fetchAttendAlert(alert.id).then(() => {
            void fetchAlerts();
        });
    };

    return (
        <AuthGuard>
            <OperationalGuard>
                <HeaderComponent />
                <main className="mt-24 overflow-x-hidden px-5 pb-32 sm:px-8">
                    <div className="mx-auto max-w-6xl">
                        {!canAccessGatehouse ? (
                            <section className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
                                <h1 className="text-xl font-bold">
                                    Acesso restrito
                                </h1>
                                <p className="mt-2 text-sm">
                                    Este painel está disponível apenas para a
                                    equipe da portaria.
                                </p>
                            </section>
                        ) : (
                            <>
                                <div className="mb-6">
                                    <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
                                        Painel da portaria
                                    </p>
                                    <h1 className="mt-1 text-3xl font-bold text-slate-950">
                                        Chegadas aguardando atendimento
                                    </h1>
                                    <p className="mt-2 text-slate-500">
                                        O tablet sinaliza novas chegadas aqui.
                                        A abertura do portão continua manual.
                                    </p>
                                </div>

                                <div className="mb-5 flex items-center justify-between rounded-3xl border border-blue-100 bg-blue-50 p-4">
                                    <div className="flex items-center gap-3">
                                        <span className="rounded-2xl bg-blue-100 p-3 text-blue-700">
                                            <Bell size={22} />
                                        </span>
                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                                                Alertas ativos
                                            </p>
                                            <p className="text-2xl font-bold text-blue-950">
                                                {waitingAlerts.length}
                                            </p>
                                        </div>
                                    </div>
                                    {alertsResult.isLoading && (
                                        <span className="text-xs text-blue-700">
                                            Atualizando...
                                        </span>
                                    )}
                                </div>

                                {alertsResult.error && (
                                    <p className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                        Não foi possível atualizar os alertas da
                                        portaria.
                                    </p>
                                )}

                                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(22rem,0.85fr)]">
                                    <section>
                                        {waitingAlerts.length === 0 ? (
                                            <section className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                                                <CheckCircle2
                                                    className="mx-auto text-emerald-600"
                                                    size={34}
                                                />
                                                <h2 className="mt-3 font-bold text-slate-950">
                                                    Nenhuma chegada aguardando
                                                </h2>
                                                <p className="mt-1 text-sm text-slate-500">
                                                    Novas leituras aparecerão
                                                    automaticamente neste painel.
                                                </p>
                                            </section>
                                        ) : (
                                            <div className="space-y-3">
                                                {waitingAlerts.map((alert) => (
                                                    <section
                                                        key={alert.id}
                                                        className="rounded-3xl border border-amber-200 bg-amber-50 p-5 shadow-sm"
                                                    >
                                                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                                            <div className="flex items-start gap-3">
                                                                <span className="rounded-2xl bg-amber-100 p-3 text-amber-700">
                                                                    <UserRound size={22} />
                                                                </span>
                                                                <div>
                                                                    <h2 className="font-bold text-amber-950">
                                                                        {alert.visitorName}
                                                                    </h2>
                                                                    <p className="mt-1 text-sm text-amber-900">
                                                                        {alert.visitorType} ·
                                                                        Apartamento{" "}
                                                                        {alert.apartment}
                                                                        {alert.block
                                                                            ? ` · Bloco ${alert.block}`
                                                                            : ""}
                                                                    </p>
                                                                    <p className="mt-2 text-xs font-semibold text-amber-800">
                                                                        {alert.authorizationMode ===
                                                                        "preauthorized"
                                                                            ? "Liberado previamente pelo morador"
                                                                            : "Aguardando confirmação do morador"}
                                                                    </p>
                                                                    <p className="mt-2 flex items-center gap-1 text-xs text-amber-800">
                                                                        <Clock3 size={14} />
                                                                        Chegou às{" "}
                                                                        {new Date(
                                                                            alert.arrivedAt,
                                                                        ).toLocaleTimeString(
                                                                            "pt-BR",
                                                                            {
                                                                                hour: "2-digit",
                                                                                minute: "2-digit",
                                                                            },
                                                                        )}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleAttend(alert)
                                                                }
                                                                disabled={
                                                                    attendResult.isLoading
                                                                }
                                                                className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60 ${
                                                                    alert.authorizationMode ===
                                                                    "preauthorized"
                                                                        ? "border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100"
                                                                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                                                                }`}
                                                            >
                                                                {alert.authorizationMode ===
                                                                    "preauthorized" && (
                                                                    <LockKeyholeOpen
                                                                        size={16}
                                                                    />
                                                                )}
                                                                {alert.authorizationMode ===
                                                                "preauthorized"
                                                                    ? "Liberar entrada"
                                                                    : "Marcar como atendido"}
                                                            </button>
                                                        </div>
                                                    </section>
                                                ))}
                                            </div>
                                        )}
                                    </section>

                                    <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                                        <div className="flex items-start gap-3">
                                            <span className="rounded-2xl bg-slate-100 p-2 text-slate-700">
                                                <History size={20} />
                                            </span>
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                    Histórico recente
                                                </p>
                                                <h2 className="mt-1 font-bold text-slate-950">
                                                    Visitantes atendidos
                                                </h2>
                                            </div>
                                        </div>
                                        {recentAlerts.length === 0 ? (
                                            <p className="mt-5 text-sm leading-6 text-slate-500">
                                                Os atendimentos realizados hoje
                                                aparecerão aqui.
                                            </p>
                                        ) : (
                                            <ul className="mt-5 space-y-4">
                                                {recentAlerts.map((alert, index) => (
                                                    <li
                                                        key={alert.id}
                                                        className="relative pl-8"
                                                    >
                                                        <span className="absolute left-0 top-3 size-3 rounded-full bg-emerald-500 ring-4 ring-emerald-50" />
                                                        {index < recentAlerts.length - 1 && (
                                                            <span className="absolute bottom-[-1.25rem] left-[5px] top-6 w-px bg-slate-200" />
                                                        )}
                                                        <div className="rounded-2xl rounded-tl-md bg-slate-50 p-4">
                                                            <div className="flex items-start justify-between gap-3">
                                                                <p className="truncate text-sm font-bold text-slate-900">
                                                                    {alert.visitorName}
                                                                </p>
                                                                <span className="shrink-0 text-[11px] font-medium text-slate-400">
                                                                    {new Date(
                                                                        alert.attendedAt ??
                                                                            alert.arrivedAt,
                                                                    ).toLocaleTimeString(
                                                                        "pt-BR",
                                                                        {
                                                                            hour: "2-digit",
                                                                            minute: "2-digit",
                                                                        },
                                                                    )}
                                                                </span>
                                                            </div>
                                                            <p className="mt-1 text-xs text-slate-500">
                                                                {alert.visitorType} ·
                                                                Apto.{" "}
                                                                {alert.apartment}
                                                                {alert.block
                                                                    ? ` · Bloco ${alert.block}`
                                                                    : ""}
                                                            </p>
                                                            <p className="mt-2 text-xs font-semibold text-slate-600">
                                                                {alert.authorizationMode ===
                                                                "preauthorized"
                                                                    ? "Liberado previamente"
                                                                    : "Confirmação na chegada"}
                                                            </p>
                                                            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                                                <CheckCircle2 size={14} />
                                                                Entrada atendida
                                                            </span>
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </aside>
                                </div>
                            </>
                        )}
                    </div>
                </main>
                <FooterComponent />
            </OperationalGuard>
        </AuthGuard>
    );
}

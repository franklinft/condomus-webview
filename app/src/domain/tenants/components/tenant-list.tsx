import {
    Building2,
    CheckCircle2,
    CircleOff,
    LoaderCircle,
    Power,
} from "lucide-react";
import { TenantRecord } from "../data/tenant";

type TenantListProps = {
    tenants: TenantRecord[];
    isLoading: boolean;
    error: unknown;
    onRetry: () => void;
    updatingTenantId: string | null;
    onStatusChange: (tenant: TenantRecord) => void;
};

export function TenantList({
    tenants,
    isLoading,
    error,
    onRetry,
    updatingTenantId,
    onStatusChange,
}: TenantListProps) {
    return (
        <section className="w-full rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                    <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
                        Ambientes cadastrados
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-slate-900">
                        Condomínios
                    </h2>
                </div>
                <span className="rounded-2xl bg-blue-50 p-3 text-blue-700">
                    <Building2 size={22} />
                </span>
            </div>

            {isLoading ? (
                <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                    Carregando condomínios...
                </p>
            ) : error ? (
                <div className="rounded-2xl bg-red-50 p-4">
                    <p className="text-sm text-red-700">
                        Não foi possível carregar os condomínios.
                    </p>
                    <button
                        type="button"
                        onClick={onRetry}
                        className="mt-3 rounded-xl border border-red-200 px-3 py-2 text-sm font-bold text-red-700 transition hover:bg-red-100 focus:outline-none focus:ring-4 focus:ring-red-100"
                    >
                        Tentar novamente
                    </button>
                </div>
            ) : tenants.length === 0 ? (
                <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                    Nenhum condomínio cadastrado.
                </p>
            ) : (
                <ul className="space-y-3">
                    {tenants.map((tenant) => {
                        const isActive = tenant.status === "active";

                        return (
                            <li
                                key={tenant.id}
                                className="flex min-w-0 flex-wrap items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3"
                            >
                                {tenant.logo ? (
                                    <img
                                        src={tenant.logo}
                                        alt=""
                                        className="h-10 w-10 rounded-xl bg-white object-contain p-1"
                                    />
                                ) : (
                                    <span className="rounded-xl bg-white p-2 text-blue-700">
                                        <Building2 size={20} />
                                    </span>
                                )}
                                <span className="min-w-0 flex-1">
                                    <strong className="block truncate text-sm text-slate-950">
                                        {tenant.name}
                                    </strong>
                                    {tenant.host && (
                                        <span className="block truncate text-xs text-slate-500">
                                            {tenant.host}
                                        </span>
                                    )}
                                    {tenant.cnpj && (
                                        <span className="block text-xs text-slate-400">
                                            CNPJ: {tenant.cnpj}
                                        </span>
                                    )}
                                    <span
                                        className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold ${isActive
                                            ? "text-emerald-700"
                                            : "text-slate-500"
                                            }`}
                                    >
                                        {isActive ? (
                                            <CheckCircle2 size={14} />
                                        ) : (
                                            <CircleOff size={14} />
                                        )}
                                        {isActive ? "Ativo" : "Inativo"}
                                    </span>
                                </span>
                                <button
                                    type="button"
                                    onClick={() => onStatusChange(tenant)}
                                    disabled={updatingTenantId === tenant.id}
                                    aria-label={`${isActive ? "Inativar" : "Ativar"} ${tenant.name}`}
                                    className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${
                                        isActive
                                            ? "border-slate-200 bg-white text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus:ring-red-100"
                                            : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 focus:ring-emerald-100"
                                    }`}
                                >
                                    {updatingTenantId === tenant.id ? (
                                        <LoaderCircle
                                            className="animate-spin"
                                            size={16}
                                        />
                                    ) : (
                                        <Power size={16} />
                                    )}
                                    <span className="hidden sm:inline">
                                        {updatingTenantId === tenant.id
                                            ? "Atualizando..."
                                            : isActive
                                                ? "Inativar"
                                                : "Ativar"}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}

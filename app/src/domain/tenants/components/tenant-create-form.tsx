"use client";

import { Building2, CheckCircle2, LoaderCircle } from "lucide-react";
import { FormEvent, useState } from "react";
import { CreateTenantData } from "../data/tenant";

type TenantCreateFormProps = {
    isLoading: boolean;
    isSaved: boolean;
    onSubmit: (data: CreateTenantData) => Promise<boolean>;
};

export function TenantCreateForm({
    isLoading,
    isSaved,
    onSubmit,
}: TenantCreateFormProps) {
    const [name, setName] = useState("");
    const [cnpj, setCnpj] = useState("");
    const [host, setHost] = useState("");
    const [hostEdited, setHostEdited] = useState(false);

    const suggestHost = (value: string) => {
        const slug = value
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");

        return slug ? `${slug}.condommus.com.br` : "";
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const created = await onSubmit({ name, cnpj, host });

        if (created) {
            setName("");
            setCnpj("");
            setHost("");
            setHostEdited(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="w-full rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
        >
            <div className="mb-6 flex items-start gap-3 border-b border-slate-100 pb-5">
                <span className="rounded-2xl bg-blue-50 p-3 text-blue-700">
                    <Building2 size={22} />
                </span>
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                        Novo tenant
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-slate-950">
                        Criar condomínio
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Cadastre o contexto que será usado para isolar os dados.
                    </p>
                </div>
            </div>

            <label className="mb-2 block text-sm font-bold text-slate-700">
                Nome do condomínio
            </label>
            <input
                required
                value={name}
                onChange={(event) => {
                    const value = event.target.value;
                    setName(value);
                    if (!hostEdited) {
                        setHost(suggestHost(value));
                    }
                }}
                placeholder="Ex: Residencial Milano"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />

            <label className="mb-2 mt-4 block text-sm font-bold text-slate-700">
                CNPJ
            </label>
            <input
                required
                inputMode="numeric"
                maxLength={14}
                value={cnpj}
                onChange={(event) =>
                    setCnpj(event.target.value.replace(/\D/g, "").slice(0, 14))
                }
                placeholder="00000000000100"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />

            <label className="mb-2 mt-4 block text-sm font-bold text-slate-700">
                Host da tenant
            </label>
            <input
                required
                type="text"
                value={host}
                onChange={(event) => {
                    setHostEdited(true);
                    setHost(event.target.value.toLowerCase());
                }}
                placeholder="milano1.condommus.com.br"
                pattern="^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$"
                title="Informe um host válido, como milano1.condommus.com.br"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
            <p className="mt-2 text-xs text-slate-500">
                O host será exclusivo e não será alterado automaticamente após o cadastro.
            </p>

            {isSaved && (
                <p className="mt-3 flex items-center gap-2 rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-700">
                    <CheckCircle2 size={18} />
                    Tenant criado com sucesso.
                </p>
            )}

            <button
                type="submit"
                disabled={isLoading}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-900 py-3.5 font-bold text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
            >
                {isLoading ? (
                    <LoaderCircle className="animate-spin" size={20} />
                ) : (
                    <Building2 size={20} />
                )}
                {isLoading ? "Criando tenant..." : "Criar tenant"}
            </button>
        </form>
    );
}

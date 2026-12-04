"use client";

import {
    Building2,
    CheckCircle2,
    ImagePlus,
    LoaderCircle,
    Upload,
} from "lucide-react";
import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { CreateTenantData } from "../data/tenant";

type TenantCreateFormProps = {
    isLoading: boolean;
    isSaved: boolean;
    onSubmit: (data: CreateTenantData) => Promise<boolean>;
};

const supportedLogoTypes = new Set(["image/png", "image/jpeg", "image/webp"]);

const prepareLogo = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        const image = new Image();

        reader.addEventListener("load", () => {
            if (typeof reader.result !== "string") {
                reject(new Error("Não foi possível preparar a logomarca."));
                return;
            }

            image.src = reader.result;
        });
        reader.addEventListener("error", () =>
            reject(new Error("Não foi possível ler a logomarca.")),
        );
        image.addEventListener("load", () => {
            const maxDimension = 512;
            const scale = Math.min(
                1,
                maxDimension / Math.max(image.naturalWidth, image.naturalHeight),
            );
            const canvas = document.createElement("canvas");

            canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

            const context = canvas.getContext("2d");
            if (!context) {
                reject(new Error("Não foi possível preparar a logomarca."));
                return;
            }

            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL("image/webp", 0.85));
        });
        image.addEventListener("error", () =>
            reject(new Error("Não foi possível preparar a logomarca.")),
        );
        reader.readAsDataURL(file);
    });

export function TenantCreateForm({
    isLoading,
    isSaved,
    onSubmit,
}: TenantCreateFormProps) {
    const [name, setName] = useState("");
    const [cnpj, setCnpj] = useState("");
    const [host, setHost] = useState("");
    const [hostEdited, setHostEdited] = useState(false);
    const [logo, setLogo] = useState("");
    const [logoError, setLogoError] = useState("");
    const logoInputRef = useRef<HTMLInputElement>(null);

    const suggestHost = (value: string) => {
        const slug = value
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");

        return slug ? `${slug}.condommus.com.br` : "";
    };

    const handleLogoChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        if (!supportedLogoTypes.has(file.type)) {
            setLogoError("Selecione uma imagem PNG, JPEG ou WebP.");
            setLogo("");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setLogoError("A logomarca deve ter no máximo 5 MB.");
            setLogo("");
            return;
        }

        try {
            const preparedLogo = await prepareLogo(file);
            setLogoError("");
            setLogo(preparedLogo);
        } catch (error) {
            setLogoError(
                error instanceof Error
                    ? error.message
                    : "Não foi possível preparar a logomarca.",
            );
            setLogo("");
        }
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const created = await onSubmit({
            name,
            cnpj,
            host,
            ...(logo ? { logo } : {}),
        });

        if (created) {
            setName("");
            setCnpj("");
            setHost("");
            setHostEdited(false);
            setLogo("");
            setLogoError("");
            if (logoInputRef.current) {
                logoInputRef.current.value = "";
            }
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
                        Novo condomínio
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
                Host do condomínio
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

            <label className="mb-2 mt-4 block text-sm font-bold text-slate-700">
                Logomarca do condomínio
            </label>
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3 transition hover:border-blue-400 hover:bg-blue-50 focus-within:ring-4 focus-within:ring-blue-100">
                {logo ? (
                    <img
                        src={logo}
                        alt="Pré-visualização da logomarca"
                        className="h-14 w-14 rounded-xl object-contain"
                    />
                ) : (
                    <span className="rounded-xl bg-white p-3 text-blue-700">
                        <ImagePlus size={22} />
                    </span>
                )}
                <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-slate-700">
                        {logo ? "Trocar imagem" : "Selecionar imagem"}
                    </span>
                    <span className="block text-xs text-slate-500">
                        PNG, JPEG ou WebP, até 5 MB
                    </span>
                </span>
                <Upload size={18} className="shrink-0 text-slate-500" />
                <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoChange}
                    className="sr-only"
                />
            </label>
            {logoError && (
                <p role="alert" className="mt-2 text-sm text-red-600">
                    {logoError}
                </p>
            )}

            {isSaved && (
                <p className="mt-3 flex items-center gap-2 rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-700">
                    <CheckCircle2 size={18} />
                    Condomínio criado com sucesso.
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
                {isLoading ? "Criando condomínio..." : "Criar condomínio"}
            </button>
        </form>
    );
}

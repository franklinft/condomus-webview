"use client";

import { ArrowLeft, Download, Share2, Smartphone } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

type BeforeInstallPromptEvent = Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export default function InstallPage() {
    const [installPrompt, setInstallPrompt] =
        useState<BeforeInstallPromptEvent | null>(null);
    const [isInstalled] = useState(() => {
        if (typeof window === "undefined") {
            return false;
        }

        return (
            window.matchMedia("(display-mode: standalone)").matches ||
            Boolean(
                (window.navigator as Navigator & { standalone?: boolean })
                    .standalone,
            )
        );
    });

    useEffect(() => {
        const handleBeforeInstallPrompt = (event: Event) => {
            event.preventDefault();
            setInstallPrompt(event as BeforeInstallPromptEvent);
        };
        window.addEventListener(
            "beforeinstallprompt",
            handleBeforeInstallPrompt,
        );

        return () => {
            window.removeEventListener(
                "beforeinstallprompt",
                handleBeforeInstallPrompt,
            );
        };
    }, []);

    const handleInstall = async () => {
        if (!installPrompt) {
            return;
        }

        await installPrompt.prompt();
        await installPrompt.userChoice;
        setInstallPrompt(null);
    };

    const handleShare = async () => {
        await navigator.share?.({
            title: "Instale o Condomus",
            text: "Acesse e instale o aplicativo Condomus:",
            url: window.location.href,
        });
    };

    return (
        <main className="min-h-dvh bg-slate-50 px-5 py-8 sm:px-8">
            <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-lg flex-col">
                <Link
                    href="/login"
                    className="inline-flex w-fit items-center gap-2 rounded-2xl px-3 py-2 text-sm font-bold text-blue-900 transition-colors hover:bg-white"
                >
                    <ArrowLeft size={18} />
                    Voltar para o login
                </Link>

                <section className="my-auto rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
                    <span className="mx-auto inline-flex rounded-2xl bg-blue-50 p-3 text-blue-900">
                        <Smartphone size={28} />
                    </span>
                    <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-blue-700">
                        Aplicativo Condomus
                    </p>
                    <h1 className="mt-1 text-2xl font-bold text-slate-950">
                        Instale no seu celular
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Use o botão abaixo para adicionar o Condomus à tela
                        inicial e acessar sem digitar o endereço.
                    </p>

                    {isInstalled ? (
                        <p className="mt-6 rounded-2xl bg-green-50 p-4 text-sm font-semibold text-green-700">
                            O Condomus já está instalado neste dispositivo.
                        </p>
                    ) : installPrompt ? (
                        <button
                            type="button"
                            onClick={handleInstall}
                            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-900 py-3 font-bold text-white transition-colors hover:bg-blue-800"
                        >
                            <Download size={19} />
                            Instalar aplicativo
                        </button>
                    ) : (
                        <div className="mt-6 rounded-2xl bg-blue-50 p-4 text-left text-sm text-blue-950">
                            <p className="font-bold">
                                Como instalar:
                            </p>
                            <p className="mt-2">
                                No Android, use o menu do Chrome e escolha
                                “Instalar aplicativo”. No iPhone, use
                                “Compartilhar” e depois “Adicionar à Tela de
                                Início”.
                            </p>
                        </div>
                    )}

                    {typeof navigator !== "undefined" &&
                        "share" in navigator && (
                            <button
                                type="button"
                                onClick={handleShare}
                                className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 py-3 font-bold text-slate-700 transition-colors hover:bg-slate-50"
                            >
                                <Share2 size={18} />
                                Compartilhar link de instalação
                            </button>
                        )}
                </section>
            </div>
        </main>
    );
}

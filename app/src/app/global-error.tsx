"use client";

import { useEffect } from "react";
import { ErrorScreen } from "src/shared/components/error-screen/error-screen";
import "./globals.css";

type GlobalErrorPageProps = {
    error: Error & { digest?: string };
    reset: () => void;
};

export default function GlobalErrorPage({
    error,
    reset,
}: GlobalErrorPageProps) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <html lang="pt-BR">
            <body>
                <ErrorScreen reset={reset} />
            </body>
        </html>
    );
}

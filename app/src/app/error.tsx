"use client";

import { useEffect } from "react";
import { ErrorScreen } from "src/shared/components/error-screen/error-screen";

type ErrorPageProps = {
    error: Error & { digest?: string };
    reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return <ErrorScreen reset={reset} />;
}

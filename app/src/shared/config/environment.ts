export const Environment = {
    webViewUrl: process.env.DEV_IP
        ? `${process.env.DEV_IP}.nip.io`
        : process.env.NEXT_PUBLIC_WEBVIEW_HOST,
    apiUrl:
        process.env.NEXT_PUBLIC_API_URL ??
        "http://localhost:8080",
    useMocks: process.env.NEXT_PUBLIC_USE_MOCKS !== "false",
    forceGlobalError:
        process.env.NEXT_PUBLIC_FORCE_GLOBAL_ERROR === "true",
};

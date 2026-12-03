import { AuthSession, normalizePermissions, normalizeRole } from "../data/auth";

const authSessionStorageKey = "condomus-auth-session";

export const saveAuthSession = (session: AuthSession) => {
    globalThis.localStorage?.setItem(
        authSessionStorageKey,
        JSON.stringify(session),
    );
};

export const clearAuthSession = () => {
    globalThis.localStorage?.removeItem(authSessionStorageKey);
};

export const getAuthSession = (): AuthSession | null => {
    const storedSession = globalThis.localStorage?.getItem(
        authSessionStorageKey,
    );

    if (!storedSession) {
        return null;
    }

    try {
        return JSON.parse(storedSession) as AuthSession;
    } catch {
        globalThis.localStorage?.removeItem(authSessionStorageKey);
        return null;
    }
};

export const isPlatformAdmin = (
    session: Pick<AuthSession, "role" | "permissions"> | null | undefined,
) => normalizeRole(session?.role) === "admin" &&
    normalizePermissions(session?.permissions).includes("all");

export const hasPermission = (
    session: Pick<AuthSession, "role" | "permissions"> | null | undefined,
    permission: string,
) => {
    const normalizedPermissions = normalizePermissions(session?.permissions);

    if (isPlatformAdmin(session)) {
        return true;
    }

    return normalizedPermissions.includes(permission.trim().toLowerCase());
};

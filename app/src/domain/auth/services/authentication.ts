import {
    AuthTokenResponse,
    LoginCredentials,
    normalizePermissions,
    normalizeRole,
    UserProfile,
} from "../data/auth";
import { nativeCommunication } from "src/shared/utils/native-communication";
import { Relations } from "src/shared/utils/relations";
import { Result } from "src/shared/utils/types/native-request";
import {
    clearAuthSession,
    getAuthSession,
    saveAuthSession,
} from "./session";

type BackendTokenResponse = {
    accessToken: string;
    expiresIn: number;
    refreshToken: string;
};

type ApiEnvelope<T> = {
    success: boolean;
    data: T | null;
};

type BackendUserProfile = Omit<UserProfile, "accountId" | "role" | "permissions"> & {
    accountId: number | string;
    role?: string | null;
    permissions?: string[] | null;
};

const getResponseData = <T>(
    payload: T | ApiEnvelope<T>,
    errorMessage: string,
): T => {
    if (
        typeof payload === "object" &&
        payload !== null &&
        "success" in payload
    ) {
        if (!payload.success || payload.data === null) {
            throw new Error(errorMessage);
        }

        return payload.data;
    }

    return payload;
};

export const authenticate = async (
    credentials: LoginCredentials,
): Promise<AuthTokenResponse> => {
    const response = await nativeCommunication.request<
        BackendTokenResponse | Result<BackendTokenResponse>
    >({
        method: "POST",
        rel: Relations.AUTH_TOKEN,
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: credentials,
    });

    const data = getResponseData(response, "Credenciais inválidas.");

    return {
        accessToken: data.accessToken,
        tokenType: "Bearer",
        expiresIn: data.expiresIn,
        expiresAt: new Date(Date.now() + data.expiresIn * 1000).toISOString(),
        refreshToken: data.refreshToken,
    };
};

export const refreshAccessToken = async (
    refreshToken: string,
): Promise<AuthTokenResponse> => {
    const response = await nativeCommunication.request<
        BackendTokenResponse | Result<BackendTokenResponse>
    >({
        method: "POST",
        rel: Relations.AUTH_REFRESH,
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: { refreshToken },
    });

    const data = getResponseData(response, "Sessão expirada.");

    return {
        accessToken: data.accessToken,
        tokenType: "Bearer",
        expiresIn: data.expiresIn,
        expiresAt: new Date(Date.now() + data.expiresIn * 1000).toISOString(),
        refreshToken: data.refreshToken,
    };
};

let refreshSessionPromise: Promise<ReturnType<typeof getAuthSession>> | null =
    null;

export const refreshAuthSession = async () => {
    const currentSession = getAuthSession();

    if (!currentSession?.refreshToken) {
        return null;
    }

    if (refreshSessionPromise) {
        return refreshSessionPromise;
    }

    refreshSessionPromise = (async () => {
        try {
            const token = await refreshAccessToken(currentSession.refreshToken);
            const refreshedSession = {
                ...currentSession,
                accessToken: token.accessToken,
                refreshToken: token.refreshToken,
                expiresAt: token.expiresAt,
            };

            saveAuthSession(refreshedSession);
            return refreshedSession;
        } catch (error) {
            clearAuthSession();
            throw error;
        } finally {
            refreshSessionPromise = null;
        }
    })();

    return refreshSessionPromise;
};

export const getUserProfile = async (
    token: AuthTokenResponse,
): Promise<UserProfile> => {
    const response = await nativeCommunication.request<
        BackendUserProfile | Result<BackendUserProfile>
    >({
        method: "GET",
        rel: Relations.AUTH_PROFILE,
        headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token.accessToken}`,
        },
    });

    const data = getResponseData(
        response,
        "Não foi possível carregar os dados cadastrais.",
    );

    return {
        ...data,
        accountId: String(data.accountId),
        role: normalizeRole(data.role),
        permissions: normalizePermissions(data.permissions),
    };
};

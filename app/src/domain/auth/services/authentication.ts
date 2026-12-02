import { AuthTokenResponse, LoginCredentials, UserProfile } from "../data/auth";
import { Environment } from "src/shared/config/environment";
import {
    clearAuthSession,
    getAuthSession,
    saveAuthSession,
} from "./session";
import { v4 as uuidv4 } from "uuid";

type BackendTokenResponse = {
    accessToken: string;
    expiresIn: number;
    refreshToken: string;
    personId: string;
    accountId: number;
    tenantId: string;
};

export const authenticate = async (
    credentials: LoginCredentials,
): Promise<AuthTokenResponse> => {
    const response = await fetch(`${Environment.apiUrl}/v1/auth/token`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            correlationId: uuidv4(),
            flowId: uuidv4(),
        },
        body: JSON.stringify(credentials),
    });

    if (!response.ok) {
        throw new Error("Credenciais inválidas.");
    }

    const data = (await response.json()) as BackendTokenResponse;

    return {
        accessToken: data.accessToken,
        tokenType: "Bearer",
        expiresIn: data.expiresIn,
        expiresAt: new Date(Date.now() + data.expiresIn * 1000).toISOString(),
        refreshToken: data.refreshToken,
        personId: data.personId,
        accountId: String(data.accountId),
        tenantId: data.tenantId,
    };
};

export const refreshAccessToken = async (
    refreshToken: string,
): Promise<AuthTokenResponse> => {
    const response = await fetch(`${Environment.apiUrl}/v1/auth/refresh`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            correlationId: uuidv4(),
            flowId: uuidv4(),
        },
        body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
        throw new Error("Sessão expirada.");
    }

    const data = (await response.json()) as BackendTokenResponse;

    return {
        accessToken: data.accessToken,
        tokenType: "Bearer",
        expiresIn: data.expiresIn,
        expiresAt: new Date(Date.now() + data.expiresIn * 1000).toISOString(),
        refreshToken: data.refreshToken,
        personId: String(data.personId),
        accountId: String(data.accountId),
        tenantId: data.tenantId,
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
    const response = await fetch(
        `${Environment.apiUrl}/v1/tenants/${token.tenantId}/users/${token.personId}`,
        {
            method: "GET",
            headers: {
                Accept: "application/json",
                Authorization: `Bearer ${token.accessToken}`,
                correlationId: uuidv4(),
                flowId: uuidv4(),
            },
        },
    );

    if (!response.ok) {
        throw new Error("Não foi possível carregar os dados cadastrais.");
    }

    return (await response.json()) as UserProfile;
};

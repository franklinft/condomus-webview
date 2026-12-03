export type AccountStatus = "active" | "inactive";

export type LoginCredentials = {
    email: string;
    password: string;
};

export type AuthTokenResponse = {
    accessToken: string;
    tokenType: "Bearer";
    expiresIn: number;
    expiresAt: string;
    refreshToken: string;
    personId: string;
    accountId: string;
    tenantId: string;
    tenantActive: boolean;
};

export type UserProfile = {
    personId: string;
    accountId: string;
    tenantId: string;
    email: string;
    name: string;
    role: string;
    permissions: string[];
    accountStatus: string;
    active: boolean;
};

export type AuthorizationResponse = {
    authorized: boolean;
    accessToken: string;
    personId: string;
    accountId: string;
    tenantId: string;
    accountStatus: AccountStatus;
    displayName: string;
    role?: string;
    permissions?: string[];
};

export type AuthSession = AuthorizationResponse & {
    expiresAt: string;
    refreshToken: string;
    role?: string;
    permissions?: string[];
};

export const normalizeRole = (role: string | null | undefined): string =>
    role?.trim().toLowerCase() ?? "";

export const normalizePermissions = (
    permissions: readonly string[] | null | undefined,
): string[] =>
    permissions
        ? [
              ...new Set(
                  permissions
                      .filter((permission): permission is string =>
                          typeof permission === "string",
                      )
                      .map((permission) => permission.trim().toLowerCase())
                      .filter(Boolean),
              ),
          ]
        : [];

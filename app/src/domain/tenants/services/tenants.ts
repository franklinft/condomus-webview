import { nativeCommunication } from "src/shared/utils/native-communication";
import { Relations } from "src/shared/utils/relations";
import { Result } from "src/shared/utils/types/native-request";
import { CreateTenantData, TenantRecord } from "../data/tenant";

type ApiTenantRecord = {
    id: string;
    name: string;
    cnpj?: string;
    host?: string;
    logo?: string;
    active?: boolean;
    status?: TenantRecord["status"];
};

const requestHeaders = {
    "Content-Type": "application/json",
    Accept: "application/json",
};

const mapTenant = (tenant: ApiTenantRecord): TenantRecord => ({
    id: tenant.id,
    name: tenant.name,
    cnpj: tenant.cnpj,
    host: tenant.host,
    logo: tenant.logo,
    status: tenant.active === false || tenant.status === "inactive"
        ? "inactive"
        : "active",
});

export const getTenants = async (): Promise<TenantRecord[]> => {
    const response = await nativeCommunication.request<
        ApiTenantRecord[] | Result<ApiTenantRecord[]>
    >({
        method: "GET",
        rel: Relations.GET_TENANTS,
        headers: requestHeaders,
    });

    const records = Array.isArray(response)
        ? response
        : response.success && Array.isArray(response.data)
            ? response.data
            : null;

    if (!records) {
        throw new Error("Resposta inválida ao listar tenants");
    }

    return records.map(mapTenant);
};

export const createTenant = async (
    data: CreateTenantData,
): Promise<TenantRecord> => {
    const response = await nativeCommunication.request<
        ApiTenantRecord | Result<ApiTenantRecord>
    >({
        method: "POST",
        rel: Relations.CREATE_TENANT,
        headers: requestHeaders,
        body: data,
    });

    if ("success" in response) {
        if (!response.success || !response.data) {
            throw new Error("Resposta inválida ao criar tenant");
        }

        return mapTenant(response.data);
    }

    return mapTenant(response);
};

export const updateTenantStatus = async (
    tenantId: string,
    active: boolean,
): Promise<TenantRecord> => {
    const response = await nativeCommunication.request<
        ApiTenantRecord | Result<ApiTenantRecord>
    >({
        method: "PUT",
        rel: Relations.UPDATE_TENANT_STATUS(),
        headers: {
            ...requestHeaders,
            tenantId,
        },
        body: { active },
    });

    if ("success" in response) {
        if (!response.success || !response.data) {
            throw new Error("Resposta inválida ao atualizar status do tenant");
        }

        return mapTenant(response.data);
    }

    return mapTenant(response);
};

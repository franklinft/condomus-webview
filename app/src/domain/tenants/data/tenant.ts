export type TenantStatus = "active" | "inactive";

export type TenantRecord = {
    id: string;
    name: string;
    cnpj?: string;
    host?: string;
    logo?: string;
    status: TenantStatus;
};

export type CreateTenantData = {
    name: string;
    cnpj: string;
    host: string;
    logo?: string;
};

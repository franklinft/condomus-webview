"use client";

import { useCallback, useEffect, useState } from "react";
import { HeaderComponent } from "src/shared/components/header/header";
import FooterComponent from "src/shared/components/footer/footer";
import { AuthGuard } from "src/shared/components/auth-guard/auth-guard";
import { AdminGuard } from "src/shared/components/admin-guard/admin-guard";
import { useService } from "src/shared/hooks/use-service";
import {
    createTenant,
    getTenants,
    updateTenantStatus,
} from "src/domain/tenants/services/tenants";
import {
    CreateTenantData,
    TenantRecord,
} from "src/domain/tenants/data/tenant";
import { TenantCreateForm } from "src/domain/tenants/components/tenant-create-form";
import { TenantList } from "src/domain/tenants/components/tenant-list";

export default function TenantsPage() {
    const [isSaved, setIsSaved] = useState(false);
    const [updatingTenantId, setUpdatingTenantId] = useState<string | null>(
        null,
    );
    const {
        fetch: fetchTenants,
        result: tenantsResult,
    } = useService(useCallback(() => getTenants(), []));
    const {
        fetch: fetchCreateTenant,
        result: createTenantResult,
    } = useService(
        useCallback((data: CreateTenantData) => createTenant(data), []),
    );
    const {
        fetch: fetchUpdateTenantStatus,
        result: updateTenantStatusResult,
    } = useService(
        useCallback(
            (tenantId: string, active: boolean) =>
                updateTenantStatus(tenantId, active),
            [],
        ),
    );

    useEffect(() => {
        void fetchTenants();
    }, [fetchTenants]);

    const handleCreateTenant = async (data: CreateTenantData) => {
        setIsSaved(false);
        const createdTenant = await fetchCreateTenant(data);

        if (!createdTenant) {
            return false;
        }

        setIsSaved(true);
        await fetchTenants();
        return true;
    };

    const handleTenantStatusChange = async (tenant: TenantRecord) => {
        setUpdatingTenantId(tenant.id);
        try {
            const updatedTenant = await fetchUpdateTenantStatus(
                tenant.id,
                tenant.status !== "active",
            );

            if (updatedTenant) {
                await fetchTenants();
            }
        } finally {
            setUpdatingTenantId(null);
        }
    };

    return (
        <AuthGuard>
            <AdminGuard>
                <HeaderComponent />
                <main className="mt-24 overflow-x-hidden px-5 pb-32 sm:px-5 lg:px-8">
                    <div className="mb-6">
                        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
                            Administração
                        </p>
                        <h1 className="mt-1 text-3xl font-bold text-slate-950">
                            Condomínios
                        </h1>
                        <p className="mt-2 text-slate-500">
                            Crie e acompanhe os condomínios disponíveis na plataforma.
                        </p>
                    </div>

                    {Boolean(createTenantResult.error) && (
                        <p className="mb-5 rounded-2xl bg-red-50 p-3 text-sm text-red-700">
                            Não foi possível criar o condomínio.
                        </p>
                    )}
                    {Boolean(updateTenantStatusResult.error) && (
                        <p className="mb-5 rounded-2xl bg-red-50 p-3 text-sm text-red-700">
                            Não foi possível atualizar o status do condomínio.
                        </p>
                    )}

                    <div className="flex flex-row flex-wrap gap-5">
                        <div className="min-w-0 flex-1 basis-full lg:basis-[calc(40%-0.625rem)]">
                            <TenantCreateForm
                                isLoading={createTenantResult.isLoading}
                                isSaved={isSaved}
                                onSubmit={handleCreateTenant}
                            />
                        </div>
                        <div className="min-w-0 flex-1 basis-full lg:basis-[calc(60%-0.625rem)]">
                            <TenantList
                                tenants={tenantsResult.data ?? []}
                                isLoading={tenantsResult.isLoading}
                                error={tenantsResult.error}
                                onRetry={() => void fetchTenants()}
                                updatingTenantId={updatingTenantId}
                                onStatusChange={(tenant) => {
                                    void handleTenantStatusChange(tenant);
                                }}
                            />
                        </div>
                    </div>
                </main>
                <FooterComponent />
            </AdminGuard>
        </AuthGuard>
    );
}

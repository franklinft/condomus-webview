export const Relations = {
    GET_VISITORS_SCHEDULES: '/v1/visitor-invitations',
    GET_VISITORS_COUNT: '/visitors-count',
    CREATE_VISITOR_INVITATION: '/v1/visitor-invitations',
    REVOKE_VISITOR_INVITATION: '/v1/visitor-invitations/revoke',
    VALIDATE_VISITOR_INVITATION: '/v1/visitor-invitations/validate',
    SYNC_OFFLINE_VALIDATIONS: '/v1/visitor-invitations/sync',
    GET_PUBLIC_VISITOR_INVITATION: '/v1/visitor-invitations/public',
    AUTHORIZE_VISITOR_INVITATION: '/v1/visitor-invitations/authorize',
    GET_PENDING_AUTHORIZATIONS: '/v1/visitor-invitations/pending-authorizations',
    GET_GATEHOUSE_ALERTS: '/v1/gatehouse/alerts',
    ATTEND_GATEHOUSE_ALERT: '/v1/gatehouse/alerts/attend',
    GET_PACKAGES: '/v1/packages',
    GET_RESIDENTS: '/v1/residents',
    CREATE_PACKAGE: '/v1/packages',
    GET_TENANTS: '/v1/tenants',
    CREATE_TENANT: '/v1/tenants',
    UPDATE_TENANT_STATUS: (): "/v1/tenants/status" => "/v1/tenants/status",
    AUTH_LOGIN: '/v1/auth/login',
    AUTH_TOKEN: '/v1/auth/token',
    AUTH_REFRESH: '/v1/auth/refresh',
    AUTH_PROFILE: '/v1/auth/profile',
    AUTH_AUTHORIZE: '/v1/auth/authorize',
} as const;

type StaticRelations = Omit<typeof Relations, "UPDATE_TENANT_STATUS">;

export type Relation =
    | StaticRelations[keyof StaticRelations]
    | "/v1/tenants/status";

export type InvitationStatus =
    | "pending"
    | "awaiting_confirmation"
    | "validated"
    | "expired"
    | "revoked"
    | "denied";

export type InvitationAuthorizationMode = "arrival" | "preauthorized";

export type VisitorInvitation = {
    id: string;
    name: string;
    visitorType: string;
    additionalInfo: string;
    authorizationMode: InvitationAuthorizationMode;
    apartment?: string;
    block?: string;
    createdAt: string;
    expiresAt: string;
    status: InvitationStatus;
    qrCodeToken: string;
    publicUrl: string;
};

export type CreateVisitorInvitationData = {
    name: string;
    visitorType: string;
    additionalInfo: string;
    authorizationMode: InvitationAuthorizationMode;
};

export type RevokeVisitorInvitationData = {
    invitationId: string;
};

export type ValidateVisitorInvitationData = {
    token: string;
    validationId: string;
    validatedAt: string;
};

export type ValidateVisitorInvitationResponse = {
    valid: boolean;
    message: string;
    invitation: VisitorInvitation | null;
    synchronized: boolean;
    residentWhatsappUrl?: string;
    requiresResidentConfirmation?: boolean;
};

export type GatehouseAlertStatus = "waiting" | "attended";

export type GatehouseAlert = {
    id: string;
    invitationId: string;
    visitorName: string;
    visitorType: string;
    authorizationMode: InvitationAuthorizationMode;
    apartment?: string;
    block?: string;
    arrivedAt: string;
    invitationStatus: InvitationStatus;
    status: GatehouseAlertStatus;
    attendedAt?: string;
};

export type AttendGatehouseAlertData = {
    alertId: string;
};

export type AuthorizeVisitorInvitationData = {
    invitationId: string;
    authorized: boolean;
};

export type PublicVisitorInvitation = Pick<
    VisitorInvitation,
    "name" | "visitorType" | "expiresAt" | "status"
>;

export type OfflineValidationData =
    ValidateVisitorInvitationData & {
        result: "validated" | "denied";
    };

export type SyncOfflineValidationsData = {
    validations: OfflineValidationData[];
};

export type SyncOfflineValidationsResponse = {
    synchronizedIds: string[];
    rejectedIds: string[];
};

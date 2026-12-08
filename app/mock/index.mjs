const visitorInvitations = [];
const gatehouseAlerts = [
  {
    id: 'gatehouse-alert-demo-waiting',
    invitationId: 'invitation-demo-waiting',
    visitorName: 'Fernanda Alves',
    visitorType: 'Convidado',
    authorizationMode: 'arrival',
    apartment: '101',
    block: 'A',
    arrivedAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    invitationStatus: 'awaiting_confirmation',
    status: 'waiting'
  },
  {
    id: 'gatehouse-alert-demo-preauthorized',
    invitationId: 'invitation-demo-attended-1',
    visitorName: 'Carlos Mendes',
    visitorType: 'Prestador',
    authorizationMode: 'preauthorized',
    apartment: '302',
    block: 'A',
    arrivedAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    invitationStatus: 'validated',
    status: 'waiting'
  },
  {
    id: 'gatehouse-alert-demo-attended-2',
    invitationId: 'invitation-demo-attended-2',
    visitorName: 'Entrega Amazon',
    visitorType: 'Delivery',
    authorizationMode: 'arrival',
    apartment: '204',
    block: 'B',
    arrivedAt: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
    invitationStatus: 'validated',
    status: 'attended',
    attendedAt: new Date(Date.now() - 40 * 60 * 1000).toISOString()
  }
];
const visitorInvitationsStorageKey = 'condomus-visitor-invitations';
const packages = [];
const tenants = [
  {
    id: 'tenant-residencial-milano-1',
    name: 'Residencial Milano',
    cnpj: '11444777000161',
    host: 'milano1.condommus.com.br',
    logo: '',
    status: 'active'
  }
];
const residents = [
  {
    id: 'resident-001',
    name: 'Maria da Silva',
    apartment: '302',
    address: 'Rua das Flores, 120',
    block: 'A'
  },
  {
    id: 'resident-002',
    name: 'João da Silva',
    apartment: '101',
    address: 'Rua das Flores, 120',
    block: 'A'
  },
  {
    id: 'resident-003',
    name: 'Ana Oliveira',
    apartment: '204',
    address: 'Rua das Flores, 120',
    block: 'B'
  },
  {
    id: 'resident-004',
    name: 'Samara Lima',
    apartment: '77',
    address: 'Avenida Napoleão Viana, 1200',
    block: 'Residencial Milano 1'
  }
];
const mockResidentWhatsapp = '5582996883163';
const mockUsers = [
  {
    email: 'morador@condomus.com',
    password: '123456',
    personId: 'person-001',
    displayName: 'Morador Condomus',
    role: 'resident',
    permissions: [
      'visitors.read',
      'visitors.create',
      'packages.read',
      'packages.create'
    ],
    associations: [
      {
        accountId: 'account-001',
        tenantId: 'tenant-residencial-milano-1',
        accountStatus: 'active'
      }
    ]
  },
  {
    email: 'inativo@condomus.com',
    password: '123456',
    personId: 'person-002',
    displayName: 'Conta Inativa',
    role: 'resident',
    permissions: [],
    associations: [
      {
        accountId: 'account-002',
        tenantId: 'tenant-residencial-milano-1',
        accountStatus: 'inactive'
      }
    ]
  },
  {
    email: 'admin@condomus.com',
    password: '123456',
    personId: 'person-admin-001',
    displayName: 'Administrador Condomus',
    role: 'admin',
    permissions: [
      'ALL'
    ],
    associations: [
      {
        accountId: 'account-admin-001',
        tenantId: 'tenant-residencial-milano-1',
        accountStatus: 'active'
      }
    ]
  },
  {
    email: 'sindico@condomus.com',
    password: '123456',
    personId: 'person-manager-001',
    displayName: 'Síndico Condomus',
    role: 'sindico',
    permissions: [
      'finance.read',
      'finance.create',
      'visitors.read',
      'visitors.create',
      'packages.read',
      'packages.create'
    ],
    associations: [
      {
        accountId: 'account-manager-001',
        tenantId: 'tenant-residencial-milano-1',
        accountStatus: 'active'
      }
    ]
  },
  {
    email: 'porteiro@condomus.com',
    password: '123456',
    personId: 'person-concierge-001',
    displayName: 'Porteiro Condomus',
    role: 'porteiro',
    permissions: [
      'visitors.read',
      'packages.read',
      'packages.create'
    ],
    associations: [
      {
        accountId: 'account-concierge-001',
        tenantId: 'tenant-residencial-milano-1',
        accountStatus: 'active'
      }
    ]
  }
];
const authSessions = new Map();
const refreshSessions = new Map();
const authTokenExpirationMs = 60 * 60 * 1000;

const isTenantActive = (tenantId) =>
  tenants.find((tenant) => tenant.id === tenantId)?.status === 'active';

const getBearerToken = (request) => {
  const authorization = request?.headers?.Authorization ||
    request?.headers?.authorization || '';
  return authorization.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length)
    : '';
};

const syncVisitorInvitations = () => {
  if (typeof globalThis.localStorage === 'undefined') {
    return;
  }

  const storedInvitations = globalThis.localStorage.getItem(
    visitorInvitationsStorageKey
  );

  if (!storedInvitations) {
    return;
  }

  try {
    const parsedInvitations = JSON.parse(storedInvitations);

    if (Array.isArray(parsedInvitations)) {
      visitorInvitations.splice(0, visitorInvitations.length, ...parsedInvitations);
    }
  } catch (error) {
    if (error instanceof SyntaxError) {
      globalThis.localStorage.removeItem(visitorInvitationsStorageKey);
      return;
    }

    throw error;
  }
};

const persistVisitorInvitations = () => {
  if (typeof globalThis.localStorage !== 'undefined') {
    globalThis.localStorage.setItem(
      visitorInvitationsStorageKey,
      JSON.stringify(visitorInvitations)
    );
  }
};

const createGatehouseAlert = (invitation, arrivedAt) => {
  const alert = {
    id: `gatehouse-alert-${Date.now()}-${gatehouseAlerts.length}`,
    invitationId: invitation.id,
    visitorName: invitation.name,
    visitorType: invitation.visitorType,
    authorizationMode: invitation.authorizationMode,
    apartment: invitation.apartment,
    block: invitation.block,
    arrivedAt,
    invitationStatus: invitation.status,
    status: 'waiting'
  };

  gatehouseAlerts.unshift(alert);
  return alert;
};

const getPublicOrigin = (request) => {
  const requestOrigin = request?.headers?.origin;
  const origin = requestOrigin || globalThis.location?.origin;
  const hostname = requestOrigin
    ? new URL(requestOrigin).hostname
    : globalThis.location?.hostname;

  if (hostname && /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
    const nipHostname = `${hostname}.nip.io`;
    const url = requestOrigin ? new URL(requestOrigin) : globalThis.location;
    const port = url?.port ? `:${url.port}` : '';
    return `${url?.protocol || 'http:'}//${nipHostname}${port}`;
  }

  return origin || 'http://localhost:3000';
};

const getVisitorType = (visitorType) => ({
  Convidado: 'visitor',
  Prestador: 'service',
  Delivery: 'delivery'
}[visitorType] || 'visitor');

const getInvitationSchedule = (invitation) => ({
  id: invitation.id,
  name: invitation.name,
  apartment: invitation.apartment,
  block: invitation.block,
  time: new Date(invitation.expiresAt).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit'
  }),
  day: 'Hoje',
  type: getVisitorType(invitation.visitorType),
  accessStatus: invitation.status === 'pending' &&
    invitation.authorizationMode === 'preauthorized'
    ? 'preauthorized'
    : invitation.status
});

const authenticateMockUser = async (request) => {
    const credentials = request.body || {};
    const user = mockUsers.find(
      (item) => item.email === credentials.email &&
        item.password === credentials.password
    );

    if (!user) {
      return {
        success: false,
        data: null
      };
    }

    const association = user.associations[0];
    const accessToken = `mock-token-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const refreshToken = `mock-refresh-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const expiresAt = Date.now() + authTokenExpirationMs;

    authSessions.set(accessToken, {
      ...user,
      ...association,
      accessToken,
      refreshToken,
      expiresAt
    });
    refreshSessions.set(refreshToken, accessToken);

    return {
      success: true,
      data: {
        accessToken,
        tokenType: 'Bearer',
        expiresIn: authTokenExpirationMs / 1000,
        expiresAt: new Date(expiresAt).toISOString(),
        refreshToken,
        personId: user.personId,
        accountId: association.accountId,
        tenantId: association.tenantId,
        tenantActive: isTenantActive(association.tenantId)
      }
    };
};

const refreshAuthMockSession = async (request) => {
  const requestedRefreshToken = request.body?.refreshToken;
  const currentAccessToken = refreshSessions.get(requestedRefreshToken);
  const session = authSessions.get(currentAccessToken);

  if (!session || session.expiresAt <= Date.now()) {
    return {
      success: false,
      data: null
    };
  }

  const accessToken = `mock-token-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const refreshToken = `mock-refresh-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const expiresAt = Date.now() + authTokenExpirationMs;

  authSessions.delete(currentAccessToken);
  refreshSessions.delete(requestedRefreshToken);
  authSessions.set(accessToken, {
    ...session,
    accessToken,
    refreshToken,
    expiresAt
  });
  refreshSessions.set(refreshToken, accessToken);

  return {
    success: true,
    data: {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: authTokenExpirationMs / 1000,
      expiresAt: new Date(expiresAt).toISOString(),
      refreshToken,
      personId: session.personId,
      accountId: session.accountId,
      tenantId: session.tenantId,
      tenantActive: isTenantActive(session.tenantId)
    }
  };
};

const getUserProfileMock = (request) => {
  const match = request.rel.match(/^\/v1\/tenants\/([^/]+)\/users\/([^/]+)$/);
  const user = mockUsers.find((item) =>
    item.personId === match?.[2] &&
    item.associations.some((association) =>
      association.tenantId === match?.[1]
    )
  );
  const association = user?.associations.find(
    (item) => item.tenantId === match?.[1]
  );

  if (!user || !association) {
    return {
      success: false,
      data: null
    };
  }

  return {
    personId: user.personId,
    accountId: association.accountId,
    tenantId: association.tenantId,
    email: user.email,
    name: user.displayName,
    role: user.role,
    permissions: user.permissions,
    accountStatus: association.accountStatus,
    active: association.accountStatus === 'active'
  };
};

const userProfileMocks = Object.fromEntries(
  mockUsers.flatMap((user) =>
    user.associations.map((association) => [
      `/v1/tenants/${association.tenantId}/users/${user.personId}`,
      getUserProfileMock
    ])
  )
);

const createUserMock = async (request) => {
  const credentials = request.body || {};
  const user = {
    personId: `person-${Date.now()}`,
    accountId: `account-${Date.now()}`,
    tenantId: '',
    email: credentials.email,
    name: credentials.name,
    accountStatus: 'pending'
  };

  return user;
};

const getAuthProfileMock = (request) => {
  const token = getBearerToken(request);
  const session = authSessions.get(token);

  if (!session || session.expiresAt <= Date.now()) {
    authSessions.delete(token);
    return {
      success: false,
      data: null
    };
  }

  return {
    personId: session.personId,
    accountId: session.accountId,
    tenantId: session.tenantId,
    email: session.email,
    name: session.displayName,
    role: session.role,
    permissions: session.permissions,
    accountStatus: session.accountStatus,
    active: session.accountStatus === 'active',
    tenantActive: isTenantActive(session.tenantId)
  };
};

export const mocks = {
  '/v1/auth/login': authenticateMockUser,
  '/v1/auth/token': async (request) => {
    const response = await authenticateMockUser(request);
    if (!response.data) {
      return response;
    }

    const {
      accessToken,
      tokenType,
      expiresIn,
      expiresAt,
      refreshToken
    } = response.data;

    return {
      accessToken,
      tokenType,
      expiresIn,
      expiresAt,
      refreshToken
    };
  },
  '/v1/auth/refresh': async (request) => {
    const response = await refreshAuthMockSession(request);
    if (!response.data) {
      return response;
    }

    const {
      accessToken,
      tokenType,
      expiresIn,
      expiresAt,
      refreshToken
    } = response.data;

    return {
      accessToken,
      tokenType,
      expiresIn,
      expiresAt,
      refreshToken
    };
  },
  '/v1/auth/profile': getAuthProfileMock,
  '/v1/users': createUserMock,
  ...userProfileMocks,

  '/v1/auth/authorize': async (request) => {
    const token = getBearerToken(request);
    const session = authSessions.get(token);
    const requested = request.body || {};

    if (!session || session.expiresAt <= Date.now()) {
      authSessions.delete(token);
      return {
        success: false,
        data: null
      };
    }

    const associationMatches = session.personId === requested.personId &&
      session.accountId === requested.accountId &&
      session.tenantId === requested.tenantId;

    if (!associationMatches || session.accountStatus !== 'active') {
      return {
        success: false,
        data: {
          authorized: false,
          accessToken: token,
          personId: session.personId,
          accountId: session.accountId,
          tenantId: session.tenantId,
          accountStatus: session.accountStatus,
          displayName: session.displayName,
          role: session.role,
          permissions: session.permissions
        }
      };
    }

    return {
      success: true,
      data: {
        authorized: true,
        accessToken: token,
        personId: session.personId,
        accountId: session.accountId,
        tenantId: session.tenantId,
        accountStatus: session.accountStatus,
        displayName: session.displayName,
        role: session.role,
        permissions: session.permissions
      }
    };
  },

  '/visitors-count': async () => 42,

  '/v1/accounts': async () => {
    syncVisitorInvitations();

    return {
    success: true,
    data: visitorInvitations
    .map(getInvitationSchedule)
    .reverse()
    .concat([{
    id: '1',
    name: 'Entrega Uber Eats',
    apartment: '101',
    block: 'A',
    time: '14:00',
    day: 'Hoje',
    type: 'visitor',
    accessStatus: 'pending'
  },
  {
    id: '2',
    name: 'Amazon Hub',
    apartment: '101',
    block: 'A',
    time: '16:00',
    day: 'Hoje',
    type: 'delivery',
    accessStatus: 'pending'
  },
  {
    id: '3',
    name: 'Manutenção',
    apartment: '101',
    block: 'A',
    time: '10:00',
    day: 'Hoje',
    type: 'service',
    accessStatus: 'pending'
  }])
    };
  },

  '/v1/visitor-invitations': async (request) => {
    syncVisitorInvitations();

    if (request.method === 'GET') {
      return {
        success: true,
        data: visitorInvitations
          .map(getInvitationSchedule)
          .reverse()
          .concat([{
            id: '1',
            name: 'Entrega Uber Eats',
            apartment: '101',
            block: 'A',
            time: '14:00',
            day: 'Hoje',
            type: 'visitor',
            accessStatus: 'pending'
          }, {
            id: '2',
            name: 'Amazon Hub',
            apartment: '101',
            block: 'A',
            time: '16:00',
            day: 'Hoje',
            type: 'delivery',
            accessStatus: 'pending'
          }, {
            id: '3',
            name: 'Manutenção',
            apartment: '101',
            block: 'A',
            time: '10:00',
            day: 'Hoje',
            type: 'service',
            accessStatus: 'pending'
          }])
      };
    }

    const data = request.body;
    const createdAt = new Date();
    const qrCodeToken = `condomus-invitation-${Date.now()}`;
    const invitation = {
      id: `invitation-${Date.now()}`,
      name: data.name,
      visitorType: data.visitorType,
      additionalInfo: data.additionalInfo,
      authorizationMode: data.authorizationMode || 'arrival',
      apartment: '101',
      block: 'A',
      createdAt: createdAt.toISOString(),
      expiresAt: new Date(createdAt.getTime() + 86400000).toISOString(),
      status: 'pending',
      qrCodeToken,
      publicUrl: `${getPublicOrigin(request)}/visitor-access?token=${qrCodeToken}`
    };

    visitorInvitations.push(invitation);
    persistVisitorInvitations();

    return {
      success: true,
      data: invitation
    };
  },

  '/v1/packages': async (request) => {
    if (request.method === 'GET') {
      return {
        success: true,
        data: packages
      };
    }

    const data = request.body;
    const packageRecord = {
      id: `package-${Date.now()}`,
      residentId: data.residentId || null,
      recipientName: data.recipientName,
      apartment: data.apartment,
      address: data.address || '',
      carrier: data.carrier || 'Não informada',
      trackingCode: data.trackingCode,
      status: 'notified',
      receivedAt: new Date().toISOString(),
      photoUrl: data.photoUrl
    };

    packages.unshift(packageRecord);

    return {
      success: true,
      data: packageRecord
    };
  },

  '/v1/residents': async () => ({
    success: true,
    data: residents
  }),

  '/v1/tenants': async (request) => {
    if (request.method === 'GET') {
      return {
        success: true,
        data: tenants
      };
    }

    const name = request.body?.name?.trim();
    const cnpj = request.body?.cnpj?.replace(/\D/g, '');
    const host = request.body?.host?.trim().toLowerCase();
    const logo = typeof request.body?.logo === 'string'
      ? request.body.logo
      : '';

    if (!name || !cnpj || !host) {
      return {
        success: false,
        data: null
      };
    }

    const tenant = {
      id: `tenant-${Date.now()}`,
      name,
      cnpj,
      host,
      logo,
      status: 'active'
    };

    tenants.unshift(tenant);

    return {
      success: true,
      data: tenant
    };
  },

  '/v1/tenants/status': async (request) => {
    if (request.method !== 'PUT') {
      return {
        success: false,
        data: null
      };
    }

    const tenantId = request.headers?.tenantId || request.headers?.tenantid;
    const tenant = tenants.find((item) => item.id === tenantId);

    if (!tenant || typeof request.body?.active !== 'boolean') {
      return {
        success: false,
        data: null
      };
    }

    tenant.status = request.body.active ? 'active' : 'inactive';

    return {
      success: true,
      data: tenant
    };
  },

  '/v1/visitor-invitations/revoke': async (request) => {
    syncVisitorInvitations();
    const invitation = visitorInvitations.find(
      (item) => item.id === request.body.invitationId
    );

    if (invitation && invitation.status === 'pending') {
      invitation.status = 'revoked';
      persistVisitorInvitations();
    }

    return {
      success: true,
      data: invitation
    };
  },

  '/v1/visitor-invitations/validate': async (request) => {
    syncVisitorInvitations();
    const invitation = visitorInvitations.find(
      (item) => item.qrCodeToken === request.body.token
    );

    if (
      invitation &&
      invitation.status === 'pending' &&
      new Date(invitation.expiresAt).getTime() <= Date.now()
    ) {
      invitation.status = 'expired';
      persistVisitorInvitations();
    }

    if (!invitation || invitation.status !== 'pending') {
      const message = !invitation
        ? 'Convite não encontrado.'
        : invitation.status === 'expired'
          ? 'Convite expirado.'
          : invitation.status === 'revoked'
            ? 'Convite revogado.'
            : invitation.status === 'denied'
              ? 'Entrada recusada pelo morador.'
            : 'Convite já utilizado.';

      return {
        success: true,
        data: {
          valid: false,
          message,
          invitation: invitation || null,
          synchronized: true
        }
      };
    }

    const validatedAt = request.body.validatedAt || new Date().toISOString();

    if (
      invitation.authorizationMode === 'arrival' &&
      !invitation.residentAuthorized
    ) {
      invitation.status = 'awaiting_confirmation';
      invitation.arrivalRequestedAt = validatedAt;
      persistVisitorInvitations();
      const gatehouseAlert = createGatehouseAlert(invitation, validatedAt);

      const whatsappMessage = [
        '🏠 *Confirmação de entrada - Condomus*',
        '',
        'Olá, morador!',
        `O visitante ${invitation.name} chegou à portaria.`,
        '',
        `Nome: ${invitation.name}`,
        `Tipo: ${invitation.visitorType}`,
        invitation.additionalInfo
          ? `Observação: ${invitation.additionalInfo}`
          : null,
        `Apartamento: ${invitation.apartment}${invitation.block ? ` · Bloco ${invitation.block}` : ''}`,
        '',
        'Acesse o Condomus para confirmar ou recusar a entrada.',
      ].filter(Boolean).join('\n');

      return {
        success: true,
        data: {
          valid: false,
          message: 'Aguardando confirmação do morador.',
          invitation,
          synchronized: true,
          requiresResidentConfirmation: true,
          gatehouseAlertId: gatehouseAlert.id,
          residentWhatsappUrl: `https://wa.me/${mockResidentWhatsapp}?text=${encodeURIComponent(whatsappMessage)}`
        }
      };
    }

    invitation.status = 'validated';
    persistVisitorInvitations();
    persistVisitorInvitations();
    const gatehouseAlert = createGatehouseAlert(invitation, validatedAt);

    const whatsappMessage = [
      '🏠 *Atualização Condomus*',
      '',
      'Olá, morador!',
      `O visitante ${invitation.name} chegou à portaria.`,
      '',
      '👤 *Dados do visitante*',
      `Nome: ${invitation.name}`,
      `Tipo: ${invitation.visitorType}`,
      invitation.additionalInfo
        ? `Observação: ${invitation.additionalInfo}`
        : null,
      '',
      '📍 *Acesso*',
      `Apartamento: ${invitation.apartment}${invitation.block ? ` · Bloco ${invitation.block}` : ''}`,
      `⏰ Validado em: ${new Date(validatedAt).toLocaleString('pt-BR')}`,
      '✅ Acesso já autorizado pelo morador. Entrada confirmada na portaria.'
    ].filter(Boolean);
    const formattedWhatsappMessage = whatsappMessage.join('\n');

    return {
      success: true,
      data: {
        valid: true,
        message: 'Acesso autorizado pelo morador. Entrada validada.',
        invitation,
        synchronized: true,
        gatehouseAlertId: gatehouseAlert.id,
        residentWhatsappUrl: `https://wa.me/${mockResidentWhatsapp}?text=${encodeURIComponent(formattedWhatsappMessage)}`
      }
    };
  },

  '/v1/visitor-invitations/authorize': async (request) => {
    syncVisitorInvitations();
    const invitation = visitorInvitations.find(
      (item) => item.id === request.body.invitationId
    );

    if (
      !invitation ||
      invitation.status !== 'awaiting_confirmation'
    ) {
      return {
        success: false,
        data: invitation || null
      };
    }

    invitation.status = request.body.authorized ? 'pending' : 'denied';
    invitation.residentAuthorized = request.body.authorized;
    invitation.authorizedAt = new Date().toISOString();
    persistVisitorInvitations();

    return {
      success: true,
      data: invitation
    };
  },

  '/v1/visitor-invitations/pending-authorizations': async () => {
    syncVisitorInvitations();

    return {
      success: true,
      data: visitorInvitations.filter(
        (invitation) => invitation.status === 'awaiting_confirmation'
      )
    };
  },

  '/v1/gatehouse/alerts': async () => ({
    success: true,
    data: gatehouseAlerts
  }),

  '/v1/gatehouse/alerts/attend': async (request) => {
    const alert = gatehouseAlerts.find(
      (item) => item.id === request.body?.alertId
    );

    if (!alert) {
      return {
        success: false,
        data: null
      };
    }

    alert.status = 'attended';
    alert.attendedAt = new Date().toISOString();

    return {
      success: true,
      data: alert
    };
  },

  '/v1/visitor-invitations/sync': async () => ({
    success: true,
    data: {
      synchronizedIds: [],
      rejectedIds: []
    }
  }),

  '/v1/visitor-invitations/public': async (request) => {
    syncVisitorInvitations();
    const invitation = visitorInvitations.find(
      (item) => item.qrCodeToken === request.body.token
    );

    return {
      success: Boolean(invitation),
      data: invitation ? {
        name: invitation.name,
        visitorType: invitation.visitorType,
        expiresAt: invitation.expiresAt,
        status: invitation.status
      } : null
    };
  },
};

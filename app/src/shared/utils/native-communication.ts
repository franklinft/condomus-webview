import { NativeRequest } from "./types/native-request";
import { mocks } from "../../../mock/index.mjs";
import {
    getAuthSession,
} from "src/domain/auth/services/session";
import { refreshAuthSession } from "src/domain/auth/services/authentication";
import { Environment } from "../config/environment";
import { Relations } from "./relations";

class NativeCommunication {
    async request<T>(request: NativeRequest): Promise<T> {
        const isNative =
            typeof window !== 'undefined' &&
            !!window.ReactNativeWebView;

        console.log('NODE_ENV:', process.env.NODE_ENV);

        if (Environment.useMocks && !isNative && process.env.NODE_ENV === 'development') {
            if (typeof window !== 'undefined') {
                const isHttps = window.location.protocol === 'https:';
                const mockOrigin = `${isHttps ? 'https' : 'http'}://${window.location.hostname}:${isHttps ? 9001 : 9000}`;
                const mockUrl = new URL(`${mockOrigin}${request.rel}`);

                if (
                    request.method === 'GET' &&
                    request.body &&
                    typeof request.body === 'object'
                ) {
                    Object.entries(request.body).forEach(([key, value]) => {
                        mockUrl.searchParams.set(key, String(value));
                    });
                }

                const response = await fetch(mockUrl, {
                    method: request.method,
                    headers: request.headers,
                    body: request.method === 'GET'
                        ? undefined
                        : JSON.stringify(request.body),
                });

                if (!response.ok) {
                    throw new Error(`Mock request failed: ${response.status}`);
                }

                return await response.json() as T;
            }

            const mockAPI = mocks[request.rel as keyof typeof mocks];

            if (!mockAPI) {
                throw new Error(`Mock não encontrado para ${request.rel}`);
            }

            return await mockAPI(request) as T;
        }

        if (!Environment.useMocks && !isNative) {
            const url = new URL(`${Environment.apiUrl}${request.rel}`);
            const headers = new Headers(request.headers);
            let session = getAuthSession();
            const authenticationRelations = [
                Relations.AUTH_LOGIN,
                Relations.AUTH_TOKEN,
                Relations.AUTH_REFRESH,
                Relations.AUTH_PROFILE,
            ];
            const isAuthenticationRequest = authenticationRelations.some(
                (relation) => relation === request.rel,
            );

            if (
                !isAuthenticationRequest &&
                session?.accessToken &&
                session.expiresAt &&
                new Date(session.expiresAt).getTime() <= Date.now()
            ) {
                session = await refreshAuthSession();
            }

            const hasValidSession = session?.accessToken &&
                session.expiresAt &&
                new Date(session.expiresAt).getTime() > Date.now();

            if (
                !isAuthenticationRequest &&
                session &&
                hasValidSession &&
                !headers.has("Authorization")
            ) {
                headers.set("Authorization", `Bearer ${session.accessToken}`);
            }

            if (!headers.has("correlationId")) {
                headers.set("correlationId", crypto.randomUUID());
            }

            if (!headers.has("flowId")) {
                headers.set("flowId", crypto.randomUUID());
            }

            if (!headers.has("channelId")) {
                headers.set("channelId", "web");
            }

            if (
                request.method === "GET" &&
                request.body &&
                typeof request.body === "object"
            ) {
                Object.entries(request.body).forEach(([key, value]) => {
                    url.searchParams.set(key, String(value));
                });
            }

            const requestOptions = {
                method: request.method,
                headers,
                body: request.method === "GET"
                    ? undefined
                    : JSON.stringify(request.body),
            };

            let response = await fetch(url, requestOptions);

            if (
                !isAuthenticationRequest &&
                response.status === 401 &&
                session?.refreshToken
            ) {
                session = await refreshAuthSession();

                if (session) {
                    headers.set("Authorization", `Bearer ${session.accessToken}`);
                    response = await fetch(url, {
                        ...requestOptions,
                        headers,
                    });
                }
            }

            if (!response.ok) {
                const errorBody = await response.text();
                let errorMessage = `Backend request failed: ${response.status}`;

                if (errorBody) {
                    try {
                        const parsedBody = JSON.parse(errorBody) as {
                            message?: unknown;
                            error?: {
                                message?: unknown;
                                code?: unknown;
                                status?: unknown;
                            };
                        };

                        if (typeof parsedBody.message === "string") {
                            errorMessage = parsedBody.message;
                        } else if (
                            typeof parsedBody.error?.message === "string"
                        ) {
                            errorMessage = parsedBody.error.message;
                        }
                    } catch {
                        // Keep the status-based message when the backend does not return JSON.
                    }
                }

                const requestError = new Error(errorMessage) as Error & {
                    status?: number;
                };
                requestError.status = response.status;
                throw requestError;
            }

            return await response.json() as T;
        }

        const message = JSON.stringify(request);

        // Android/iOS bridge
        if (
            typeof window !== 'undefined' &&
            window.ReactNativeWebView
        ) {
            window.ReactNativeWebView.postMessage(message);
            const mockAPI = mocks[request.rel as keyof typeof mocks];

            return await mockAPI(request) as T;

            // Aqui você implementaria o mecanismo
            // request/response usando Promise + id
            // return new Promise<T>((resolve, reject) => {
            //     // armazenar resolve/reject
            // });
        }

        throw new Error('Native bridge unavailable');
    }
}

export const nativeCommunication =
    new NativeCommunication();

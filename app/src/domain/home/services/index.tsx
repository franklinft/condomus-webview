import { VisitorSchedule } from "../data/data-visitors-scheduled";
import { nativeCommunication } from "../../../shared/utils/native-communication";
import { Relations } from "../../../shared/utils/relations";
import { Environment } from "../../../shared/config/environment";
import { v4 as uuidv4 } from "uuid";

export interface VisitorSchedulesResponse {
    data: VisitorSchedule[];
    success: boolean;
}

const delay = (ms: number) =>
    new Promise(resolve => setTimeout(resolve, ms));

export const forceGlobalErrorForDevelopment = (): void => {
    if (Environment.forceGlobalError) {
        throw new Error("Erro global forçado para validação da tela de erro.");
    }
};

export const getVisitorsSchedules = async (): Promise<VisitorSchedule[]> => {
    await delay(2000);

    const response = await nativeCommunication.request<VisitorSchedulesResponse>({
        method: 'GET',
        rel: Relations.GET_VISITORS_SCHEDULES,
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            correlationId: uuidv4(),
            flowId: uuidv4()
        },
    });

    console.log('Request Sent for:', {
        method: 'GET',
        rel: Relations.GET_VISITORS_SCHEDULES
    });
    console.log('Get Visitors Schedules Response:', response);
    return response.data;
};

export const getVisitorsCount = async (): Promise<number> => {
    const response = await nativeCommunication.request<number>({
        method: 'GET',
        rel: Relations.GET_VISITORS_COUNT,
    });

    return response;
};

import { graphqlRequest } from "@/lib/graphql-client";
import type {
  Appointment,
  CreateAppointmentInput,
  CreateAppointmentResponse,
  AppointmentQueryResponse,
} from "@repo/types";

export const CREATE_APPOINTMENT_MUTATION = `
  mutation CreateAppointment($input: CreateAppointmentInput!) {
    createAppointment(input: $input) {
      id
      referenceCode
      status
      startTime
      endTime
      totalDurationMin
      totalPriceCents
      customerName
      customerEmail
      customerPhone
      notes
      createdAt
      coiffeur {
        id
        displayName
        salonName
        address
        phone
        avatarUrl
      }
      services {
        id
        serviceId
        name
        durationMin
        priceCents
      }
    }
  }
`;

export async function createAppointment(
  input: CreateAppointmentInput,
): Promise<Appointment> {
  const data = await graphqlRequest<CreateAppointmentResponse>(
    CREATE_APPOINTMENT_MUTATION,
    { input },
  );
  return data.createAppointment;
}

export const GET_APPOINTMENT_QUERY = `
  query GetAppointment($id: ID, $referenceCode: String) {
    appointment(id: $id, referenceCode: $referenceCode) {
      id
      referenceCode
      status
      startTime
      endTime
      totalDurationMin
      totalPriceCents
      customerName
      customerEmail
      customerPhone
      notes
      createdAt
      coiffeur {
        id
        displayName
        salonName
        address
        phone
        avatarUrl
      }
      services {
        id
        serviceId
        name
        durationMin
        priceCents
      }
    }
  }
`;

export async function getAppointment(
  referenceCode: string,
): Promise<Appointment | null> {
  const data = await graphqlRequest<AppointmentQueryResponse>(
    GET_APPOINTMENT_QUERY,
    { referenceCode },
  );
  return data.appointment;
}

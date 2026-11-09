import { graphqlRequest } from "@/lib/graphql-client";
import type { Coiffeur, CoiffeursQueryResponse } from "@repo/types";

export const GET_COIFFEURS_QUERY = `
  query GetCoiffeurs($take: Int, $skip: Int) {
    coiffeurs(take: $take, skip: $skip) {
      id
      displayName
      salonName
      avatarUrl
      address
      phone
      contactEmail
      priceLevel
      ratingAvg
      reviewCount
      services {
        id
        name
        durationMin
        priceCents
      }
    }
  }
`;

export async function getCoiffeurs(
  take: number = 20,
  skip: number = 0,
): Promise<Coiffeur[]> {
  const data = await graphqlRequest<CoiffeursQueryResponse>(
    GET_COIFFEURS_QUERY,
    { take, skip },
  );
  return data.coiffeurs;
}


const GRAPHQL_ENDPOINT =
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/graphql";

export async function graphqlRequest<T>(
    query: string,
    variables?: Record<string, unknown>,
): Promise<T> {
    const res = await fetch(GRAPHQL_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables }),
    });

    const json = await res.json();

    if (json.errors) {
        throw json.errors[0];
    }

    return json.data;
}

export interface SignupValues {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
}

export async function signup(values: SignupValues) {
    const response = await fetch("http://localhost:4000/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            query: `
        mutation Signup($input: SignUpInput!) {
          signup(input: $input) {
            id
            email
          }
        }
      `,
            variables: {
                input: values,
            },
        }),
    });

    const data = await response.json();
    return data;
}

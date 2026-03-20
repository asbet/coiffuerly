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


export interface LoginValues {
    email: string;
    password: string;
}


export async function login(values: LoginValues) {
    const response = await fetch("http://localhost:4000/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            query: `
        mutation Login($input: LoginInput!) {
          login(input: $input) {
            id
            email
            firstName
            lastName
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
import { env } from "@/lib/api-url";

export interface SignupValues {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export async function signup(values: SignupValues) {
  const response = await fetch(env.apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `
        mutation Signup($input: SignUpInput!) {
          signup(input: $input) {
            user {
              id
              email
            }
            accessToken
            refreshToken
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
  const response = await fetch(env.apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `
        mutation Login($input: LoginInput!) {
          login(input: $input) {
            user {
              id
              email
              firstName
              lastName
            }
            accessToken
            refreshToken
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

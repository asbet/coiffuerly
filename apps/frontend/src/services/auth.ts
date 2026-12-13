import { env } from "@/lib/api-url";
import { Role } from "@repo/types";

export interface SignupValues {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: Role;
}

export async function signup(values: SignupValues, locale?: string) {
  const response = await fetch(env.apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(locale ? { "Accept-Language": locale } : {})
    },
    body: JSON.stringify({
      query: `
        mutation Signup($input: SignUpInput!) {
          signup(input: $input) {
            user {
              id
              firstName
              lastName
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

export async function login(values: LoginValues, locale?: string) {
  const response = await fetch(env.apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(locale ? { "Accept-Language": locale } : {})
    },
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

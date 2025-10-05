// apps/frontend/src/pages/_error.tsx
type ErrorProps = {
  statusCode?: number;
};

export default function ErrorPage({ statusCode }: ErrorProps) {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <h1 className="text-red-600 font-bold text-xl">
        {statusCode
          ? `An error ${statusCode} occurred on the server.`
          : "An unexpected error occurred on the client."}
      </h1>
    </div>
  );
}

import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";
import AccountForm from "../../../../features/platform/AccountForm";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ screen: string }>;
}) {
  const key = (await params).screen;
  return {
    title:
      ((
        {
          login: "Sign in",
          register:
            process.env.PICKMYVIEW_MODE === "platform"
              ? "Create an account"
              : "Create a demo account",
          forgot: "Recover your account",
        } as Record<string, string>
      )[key] ?? "Account") + " · PickMyView",
  };
}
export default async function Account({
  params,
}: {
  params: Promise<{ screen: string }>;
}) {
  const { screen } = await params;
  if (screen !== "login" && screen !== "register" && screen !== "forgot")
    notFound();
  if (process.env.PICKMYVIEW_MODE === "platform") {
    return (
      <main id="content" className="wrap subpage">
        <h1>Account access</h1>
        <p>
          Your identity provider handles sign-in, registration and recovery.
        </p>
        <form method="post" action="/v1/account/login">
          <button type="submit">Continue to sign in</button>
        </form>
      </main>
    );
  }
  return <AccountForm key={screen} entry={screen} />;
}

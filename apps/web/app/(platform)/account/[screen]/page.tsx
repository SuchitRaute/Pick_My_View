import { notFound } from "next/navigation";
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
          register: "Create a demo account",
          forgot: "Recover your account",
        } as Record<string, string>
      )[key] ?? "Account") + " · PickMyView",
  };
}
export function generateStaticParams() {
  return ["login", "register", "forgot"].map((screen) => ({ screen }));
}
export default async function Account({
  params,
}: {
  params: Promise<{ screen: string }>;
}) {
  const { screen } = await params;
  if (screen !== "login" && screen !== "register" && screen !== "forgot")
    notFound();
  return <AccountForm key={screen} entry={screen} />;
}

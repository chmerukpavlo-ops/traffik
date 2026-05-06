import { getLocale, getTranslations } from "next-intl/server";

import { Link, redirect } from "@/i18n/navigation";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Input from "@/components/ui/input";
import { getCurrentSession } from "@/lib/session";

type RegisterPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const session = await getCurrentSession();
  const locale = await getLocale();

  if (session) {
    redirect({ href: "/dashboard", locale });
    return null;
  }

  const t = await getTranslations("auth");
  const params = await searchParams;
  const errorMessages: Record<string, string> = {
    invalid_input: t("errors.invalid_input"),
    email_exists: t("errors.email_exists"),
    server_error: t("errors.server_error"),
  };
  const message = params.error ? (errorMessages[params.error] ?? null) : null;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <Card className="space-y-6 p-6 sm:p-8" elevated>
        <h1 className="text-gradient-lux text-2xl font-semibold">{t("registerTitle")}</h1>

        {message ? (
          <Alert tone="error">
            {message}
          </Alert>
        ) : null}

        <form action="/api/auth/register" method="post" className="space-y-4">
          <Input name="email" type="email" placeholder={t("email")} required />
          <Input name="password" type="password" placeholder={t("password")} required />
          <Input name="telegram" type="text" placeholder={t("telegram")} />
          <Button type="submit" className="w-full" size="lg">
            {t("submitRegister")}
          </Button>
        </form>

        <p className="text-center text-sm text-muted">
          {t("hasAccount")}{" "}
          <Link href="/login" className="font-medium text-accent hover:text-accent-hover">
            {t("linkLogin")}
          </Link>
        </p>
      </Card>
    </main>
  );
}

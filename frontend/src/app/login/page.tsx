import { LockKeyhole } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";

import { Brand } from "@/components/layout/brand";
import { LoginForm } from "@/features/auth/components/login-form";
import { getAdminSession } from "@/features/auth/server-session";

export const metadata: Metadata = { title: "Sign in | Doctor Tracker" };

export default async function LoginPage() {
  if (await getAdminSession()) redirect("/dashboard");

  return (
    <main className="grid min-h-dvh bg-card lg:grid-cols-[52%_48%]">
      <div className="grid min-w-0 grid-rows-[auto_1fr_auto] px-6 py-[clamp(1rem,4dvh,2.5rem)] sm:px-12 lg:px-10 xl:px-14">
        <Brand />
        <section className="page-enter mx-auto grid w-full max-w-[460px] content-center gap-[clamp(1.25rem,4dvh,2.5rem)] py-[clamp(1rem,4dvh,3rem)] lg:max-w-[36vw]" aria-labelledby="sign-in-title">
          <div className="flex flex-col gap-3">
            <h1 id="sign-in-title" className="text-[clamp(2.25rem,min(4.1vw,7.4dvh),3.75rem)] leading-[1.04] font-bold tracking-[-0.06em]">Welcome back</h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-[17px] xl:text-[20px]">Sign in to manage your doctors and patients.</p>
          </div>
          <LoginForm />
        </section>
        <div className="flex items-center gap-2 text-sm font-medium text-secondary-strong">
          <LockKeyhole aria-hidden="true" className="size-4" /> Administrator access only
        </div>
      </div>
      <aside className="hidden min-w-0 flex-col overflow-hidden rounded-[24px] bg-sidebar lg:my-[clamp(1rem,4dvh,2.25rem)] lg:mr-6 lg:flex">
        <div className="relative min-h-[clamp(10rem,32dvh,20rem)] flex-1">
          <Image
            src="/images/clinical-team.webp"
            alt=""
            fill
            preload
            sizes="(min-width: 1024px) 48vw, 1px"
            className="object-cover object-[54%_center]"
          />
        </div>
        <div className="flex shrink-0 flex-col justify-center gap-3 px-8 py-[clamp(1rem,3.7dvh,2rem)] text-white xl:px-10">
          <span aria-hidden="true" className="mb-2 h-1 w-20 rounded-full bg-sidebar-accent" />
          <p className="text-[clamp(1.65rem,2.7vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.045em]">Care starts with coordination.</p>
          <p className="text-[15px] leading-relaxed text-sidebar-muted xl:text-lg">One workspace for doctor and patient records.</p>
        </div>
      </aside>
    </main>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { submitAuth } from "../auth-client";
import { loginSchema, type LoginValues } from "../validation";

export function LoginForm() {
  const [visible, setVisible] = useState(false);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function signIn(credentials: LoginValues) {
    try {
      const status = await submitAuth("login", credentials);

      if (status === 200) {
        window.location.replace("/dashboard");
        return;
      }
      if (status === 401) {
        setError("root", { message: "Invalid email or password." });
        return;
      }
      if (status === 429) {
        setError("root", { message: "Too many attempts. Try again later." });
        return;
      }
    } catch {
      // Network and response errors use the same message as other sign-in failures.
    }

    setError("root", { message: "Could not sign in. Please try again." });
  }

  return (
    <form method="post" onSubmit={handleSubmit(signIn)} noValidate>
      <FieldGroup className="gap-[clamp(0.875rem,2.7dvh,1.5rem)]">
        <Field data-invalid={!!errors.email} className="gap-2">
          <FieldLabel htmlFor="email" className="xl:text-base">Email address</FieldLabel>
          <div className="relative">
            <Mail aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-secondary-strong" />
            <Input
              id="email"
              type="email"
              autoComplete="username"
              placeholder="Email address"
              spellCheck={false}
              required
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "email-error" : undefined}
              className="h-[52px] pl-11 md:text-[15px] xl:h-[clamp(3rem,7.25dvh,3.75rem)] xl:text-base"
              {...register("email")}
            />
          </div>
          {errors.email && <FieldError id="email-error">{errors.email.message}</FieldError>}
        </Field>
        <Field data-invalid={!!errors.password} className="gap-2">
          <FieldLabel htmlFor="password" className="xl:text-base">Password</FieldLabel>
          <div className="relative">
            <LockKeyhole aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-secondary-strong" />
            <Input
              id="password"
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Password"
              required
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "password-error" : undefined}
              className="h-[52px] pr-[52px] pl-11 md:text-[15px] xl:h-[clamp(3rem,7.25dvh,3.75rem)] xl:text-base"
              {...register("password")}
            />
            <Button type="button" size="icon" variant="ghost" className="absolute top-1/2 right-1 -translate-y-1/2 text-secondary-strong" aria-label={visible ? "Hide password" : "Show password"} aria-controls="password" onClick={() => setVisible((value) => !value)}>
              {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
            </Button>
          </div>
          {errors.password && <FieldError id="password-error">{errors.password.message}</FieldError>}
        </Field>
        {errors.root?.message && <FieldError className="rounded-md border border-destructive/25 bg-destructive/5 px-3 py-2.5">{errors.root.message}</FieldError>}
        <Button type="submit" size="lg" className="mt-2 h-[52px] text-[15px] xl:h-[clamp(3rem,7.4dvh,3.875rem)] xl:text-[17px]" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? "Signing in…" : "Sign in"}
          {isSubmitting ? <LoaderCircle aria-hidden="true" data-icon="inline-end" className="motion-safe:animate-spin" /> : <ArrowRight aria-hidden="true" data-icon="inline-end" />}
        </Button>
      </FieldGroup>
    </form>
  );
}

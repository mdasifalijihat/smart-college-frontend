"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { GraduationCap } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { ResourceForm } from "@/components/ui/resource-form";
import { currentUser, register, signIn } from "@/services/authApi";
import { errorMessage } from "@/lib/api";
const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1).max(128),
});
const signupSchema = loginSchema.extend({
  name: z.string().trim().min(1).max(100),
  password: z
    .string()
    .min(8, "Use at least 8 characters for your password.")
    .max(128),
});
export function AuthForm({ signup = false }: { signup?: boolean }) {
  const router = useRouter();
  const client = useQueryClient();
  return (
    <main className="auth-layout">
      <Link className="brand" href="/">
        <span>
          <GraduationCap size={22} />
        </span>
        Campus Desk
      </Link>
      <Card className="auth-panel gap-4">
        <CardHeader className="auto-rows-auto grid-rows-none px-0">
          <p className="eyebrow">College portal</p>
          <h1>{signup ? "Create your account" : "Welcome back"}</h1>
          <CardDescription>
            {signup
              ? "Register for student access."
              : "Sign in to your college dashboard."}
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 [&_form]:mt-0">
          <ResourceForm
            label={signup ? "Create student account" : "Sign in"}
            fields={[
              ...(signup
                ? [
                    {
                      name: "name",
                      label: "Full name",
                      maxLength: 100,
                      autoComplete: "name",
                    },
                  ]
                : []),
              {
                name: "email",
                label: "Email",
                type: "email",
                autoComplete: "email",
              },
              {
                name: "password",
                label: "Password",
                type: "password",
                maxLength: 128,
                autoComplete: signup ? "new-password" : "current-password",
              },
            ]}
            onSubmit={async (values) => {
              try {
                if (signup) {
                  const { name, email, password } = signupSchema.parse(values);
                  await register(name, email, password);
                } else {
                  const { email, password } = loginSchema.parse(values);
                  await signIn(email, password);
                }
                await client.cancelQueries();
                client.removeQueries({ queryKey: ["college"] });
                client.removeQueries({ queryKey: ["session"] });
                const user = await currentUser();
                if (!user) {
                  if (signup) {
                    toast.success("Account created. Please sign in.");
                    router.replace("/login");
                    return;
                  }
                  throw new Error(
                    "The session cookie was not received. Check the API and browser origin settings.",
                  );
                }
                client.setQueryData(["session"], user);
                router.replace("/" + user.role.toLowerCase());
              } catch (error) {
                toast.error(
                  error instanceof z.ZodError
                    ? error.issues[0]?.message
                    : errorMessage(error),
                );
                throw error;
              }
            }}
          />
        </CardContent>
        <CardFooter className="px-0">
          <p className="auth-link">
            {signup ? "Already registered?" : "New student?"}{" "}
            <Link href={signup ? "/login" : "/register"}>
              {signup ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </CardFooter>
      </Card>
    </main>
  );
}

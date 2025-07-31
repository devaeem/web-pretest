"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/api.call";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const RegisterSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    name: z.string().min(1, "Name is required"),
    phone: z.string().regex(/^0\d{9}$/, "Invalid phone number"),
    confirmPassword: z
      .string()
      .min(6, "Password must be at least 6 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof RegisterSchema>;

const Register = () => {
  const router = useRouter();
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      email: "",
      password: "",
      name: "",
      phone: "",
      confirmPassword: "",
    },
  });

  const { mutate: register } = useMutation({
    mutationFn: async (data: RegisterFormValues) =>
      await api.post("/users", {
        email: data.email,
        password: data.password,
        name: data.name,
        phone: data.phone,
      }),
    onSuccess: () => {
      toast.success("Registration successful");
      router.push("/");
    },
    onError: () => {
      toast.error("Registration failed");
    },
  });

  const onSubmit = async (data: RegisterFormValues) => {
    await register(data);
  };
  return (
    <>
      <div className="flex w-full items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <Card>
            <CardHeader>
              <CardTitle>Register</CardTitle>
              <CardDescription>
                Enter your email and password below to register to your account
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="flex flex-col gap-6">
                  <div className="grid gap-3">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="m@example.com"
                      className={cn(
                        form.formState.errors.email && "border-red-500"
                      )}
                      {...form.register("email")}
                    />
                    {form.formState.errors.email && (
                      <p className="text-red-500">
                        {form.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                  <div className="grid gap-3">
                    <div className="flex items-center">
                      <Label htmlFor="password">Password</Label>
                    </div>
                    <Input
                      id="password"
                      type="password"
                      placeholder="********"
                      className={cn(
                        form.formState.errors.password && "border-red-500"
                      )}
                      {...form.register("password")}
                    />
                    {form.formState.errors.password && (
                      <p className="text-red-500">
                        {form.formState.errors.password.message}
                      </p>
                    )}
                  </div>
                  <div className="grid gap-3">
                    <div className="flex items-center">
                      <Label htmlFor="password">Confirm Password</Label>
                    </div>
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="********"
                      className={cn(
                        form.formState.errors.confirmPassword &&
                          "border-red-500"
                      )}
                      {...form.register("confirmPassword")}
                    />
                    {form.formState.errors.confirmPassword && (
                      <p className="text-red-500">
                        {form.formState.errors.confirmPassword.message}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-3">
                    <div className="flex items-center">
                      <Label htmlFor="name">Name</Label>
                    </div>
                    <Input
                      id="name"
                      type="text"
                      placeholder="John Doe"
                      className={cn(
                        form.formState.errors.name && "border-red-500"
                      )}
                      {...form.register("name")}
                    />
                    {form.formState.errors.name && (
                      <p className="text-red-500">
                        {form.formState.errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-3">
                    <div className="flex items-center">
                      <Label htmlFor="phone">Phone</Label>
                    </div>
                    <Input
                      id="phone"
                      type="text"
                      placeholder="0812345678"
                      className={cn(
                        form.formState.errors.phone && "border-red-500"
                      )}
                      {...form.register("phone")}
                    />
                    {form.formState.errors.phone && (
                      <p className="text-red-500">
                        {form.formState.errors.phone.message}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-3">
                    <Button
                      type="submit"
                      className="w-full bg-blue-500 hover:bg-blue-600"
                      disabled={
                        form.formState.isSubmitting ||
                        form.watch("password") !== form.watch("confirmPassword")
                      }
                    >
                      {form.formState.isSubmitting
                        ? "Registering..."
                        : "Register"}
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default Register;

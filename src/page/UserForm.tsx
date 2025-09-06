"use client";

import React, { useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import clsx from "clsx";

import { updateUserAPI } from "../service/user-apis";
import { UpdateUserFormSchema, userUpdateSchema } from "../schema/user-schema";

type Props = {
  userData?: UpdateUserFormSchema;
  onClose?: () => void;
};

const UserForm = ({ userData, onClose }: Props) => {
  const methods = useForm<UpdateUserFormSchema>({
    resolver: zodResolver(userUpdateSchema),
    defaultValues: userData || {
      username: "",
      email: "",
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setError,
  } = methods;

  const queryClient = useQueryClient();

  useEffect(() => {
    if (userData) {
      reset(userData);
    }
  }, [userData, reset]);

  const mutation = useMutation({
    mutationFn: (formData: UpdateUserFormSchema) =>
      updateUserAPI(formData, userData?.id?.toString() || ''),
    onSuccess: () => {
      toast.success("User updated successfully");
      queryClient.invalidateQueries({ queryKey: ["users"] });
      onClose?.();
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        error?.errorDetails?.message ||
        error?.message ||
        "Update failed";

      toast.error(message);

      if (typeof message === "string" && message.includes("taken")) {
        setError("username", {
          type: "manual",
          message: "Username is already taken",
        });
      }
    },
  });

  const onSubmit = (formData: UpdateUserFormSchema) => {
    mutation.mutate(formData);
  };

  return (
    <FormProvider {...methods}>
      <div className="bg-white p-8 rounded shadow-md">
        <h2 className="text-2xl font-bold text-center mb-6">Edit User</h2>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-4">
            <label htmlFor="username" className="block font-semibold mb-1">
              Username
              <span className="text-xs text-gray-500 ml-1">(must be unique)</span>
            </label>
            <input
              {...register("username")}
              id="username"
              className={clsx(
                "w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:border-blue-300",
                { "border-red-500": errors.username }
              )}
              placeholder="Enter username"
            />
            {errors.username && (
              <p className="text-red-500 text-sm mt-1">{errors.username.message}</p>
            )}
          </div>

          <div className="mb-4">
            <label htmlFor="email" className="block font-semibold mb-1">Email</label>
            <input
              {...register("email")}
              id="email"
              type="email"
              className={clsx(
                "w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:border-blue-300",
                { "border-red-500": errors.email }
              )}
              placeholder="Enter email"
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
            )}
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>

  <button
    type="submit"
    disabled={mutation.isPending}
    className={clsx(
      "w-full px-4 py-2 rounded text-white",
      mutation.isPending
        ? "bg-blue-400 cursor-not-allowed"
        : "bg-blue-600 hover:bg-blue-700"
    )}
  >
    {mutation.isPending ? "Updating..." : "Update User"}
  </button>
</form>



          
        </form>
      </div>
    </FormProvider>
  );
};

export default UserForm;

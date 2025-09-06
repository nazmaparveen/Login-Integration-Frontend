"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import clsx from "clsx";
import { getAllUsersAPI, deleteUserAPI } from "../service/user-apis";
import { UpdateUserFormSchema } from "../schema/user-schema";
import UserForm from "./UserForm";

const UserPage = () => {
  const [selectedUser, setSelectedUser] = useState<UpdateUserFormSchema | undefined>();
  const queryClient = useQueryClient();

  const { data: users, isLoading, error } = useQuery<UpdateUserFormSchema[]>({
    queryKey: ["users"],
    queryFn: getAllUsersAPI,
  });

  const deleteMutation = useMutation({
    mutationFn: (userId: number) => deleteUserAPI(userId.toString()),
    onSuccess: () => {
      toast.success("User deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete user");
    },
  });

  const handleEdit = (id: number | undefined) => {
    if (!id) return;
    const userToEdit = users?.find(u => u.id === id);
    setSelectedUser(userToEdit);
  };

  const handleDelete = (id: number | undefined) => {
    if (!id) return;
    if (window.confirm("Are you sure you want to delete this user?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleFormClose = () => {
    setSelectedUser(undefined);
    queryClient.invalidateQueries({ queryKey: ["users"] });
  };


  if (isLoading) return <p className="p-6 text-center">Loading users...</p>;
  if (error) return <p className="p-6 text-center text-red-500">Error loading users.</p>;
  if (!users || users.length === 0) return <p className="p-6 text-center">No users found.</p>;

  return (
    <div className="p-6">
      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <UserForm userData={selectedUser} onClose={handleFormClose} />
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-gray-600 mt-1">Total Users: {users.length}</p>
        </div>
        {/* <div className="flex items-center gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search users..."
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="absolute right-3 top-2.5 text-gray-400">🔍</span>
          </div>
        </div> */}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map((user) => (
          <div key={user.id} className="border rounded-lg p-4 shadow hover:shadow-md transition-shadow bg-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500 mb-2">ID: {user.id}</p>
                <p className="font-medium text-lg mb-1">{user.username}</p>
                <p className="text-gray-600">{user.email}</p>
              </div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Active
              </span>
            </div>
            <div className="mt-4 pt-4 border-t flex justify-between items-center">
              <p className="text-xs text-gray-500">Created: {new Date().toLocaleDateString()}</p>
              <div className="flex gap-2">

                <button
                  className={clsx(
                    "px-3 py-1 rounded transition-colors",
                    selectedUser?.id === user.id
                      ? "bg-blue-100 text-blue-800 cursor-wait"
                      : "text-blue-600 hover:text-blue-800"
                  )}
                  onClick={() => handleEdit(user.id)}
                  disabled={selectedUser?.id === user.id}
                >
                  {selectedUser?.id === user.id ? "Editing..." : "Edit"}
                </button>


                <button
                  className="text-red-600 hover:text-red-800 px-3 py-1 rounded"
                  onClick={() => handleDelete(user.id)}
                  disabled={selectedUser?.id === user.id}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserPage;

import api from "./api";

export const getUsers = (params) => api.get("/users", { params });
export const getUserById = (id) => api.get(`/users/${id}`);
export const toggleUserStatus = (id, isActive) =>
  api.put(`/users/${id}/status`, { isActive });
export const updateProfile = (payload) => api.put("/users/profile", payload);
export const updatePassword = (payload) => api.put("/users/password", payload);

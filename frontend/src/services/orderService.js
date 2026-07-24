import api from "./api";

export const getOrders = (params) => api.get("/orders", { params });
export const getOrderById = (id) => api.get(`/orders/${id}`);
export const createOrder = (payload) => api.post("/orders", payload);
export const updateOrderStatus = (id, status) => api.put(`/orders/${id}`, { status });
export const deleteOrder = (id) => api.delete(`/orders/${id}`);

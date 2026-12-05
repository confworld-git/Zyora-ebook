import axios from "axios";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

const adminApi = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  withCredentials: true,
});

export default adminApi;

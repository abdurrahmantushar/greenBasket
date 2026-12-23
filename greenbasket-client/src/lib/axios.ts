
import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
});

api.interceptors.request.use(async (config) => {
  if (typeof window !== "undefined") {
    const response = await fetch("/api/backend-token", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    if (response.ok) {
      const data = await response.json();

      if (data.token) {
        config.headers.Authorization = `Bearer ${data.token}`;
      }
    } else if (response.status !== 401) {
      throw new Error("Failed to retrieve authentication token");
    }
  }

  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    config.headers.delete("Content-Type");
  } else if (config.data && !config.headers["Content-Type"]) {
    config.headers["Content-Type"] = "application/json";
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Something went wrong";

    return Promise.reject(new Error(message));
  },
);

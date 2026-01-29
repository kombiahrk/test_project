import axios from "axios";
import { API_URLS } from "../jsx/constant/Constants";

const api = axios.create({
  baseURL: API_URLS.BASE_URL,
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const tokenDetailsString = localStorage.getItem("userDetails");

    if (tokenDetailsString) {
      try {
        const tokenDetails = JSON.parse(tokenDetailsString);
        const token = tokenDetails?.idToken;

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (e) {
        console.error("Invalid userDetails in localStorage", e);
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = "/panel/login";
    }
    return Promise.reject(error);
  }
);

export default api;

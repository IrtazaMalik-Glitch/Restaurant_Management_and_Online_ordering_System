// services/api.js
// One Axios instance used by the whole app.
import axios from "axios";

const api = axios.create({
  // In development, Vite forwards "/api" to http://localhost:5000 (see vite.config.js)
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true, // send the HTTP-only login cookie with every request
});

// Gets a readable error message from an Axios error
export const getErrorMessage = (error) => {
  if (error.response && error.response.data && error.response.data.message) {
    return error.response.data.message;
  }
  return "Something went wrong. Please check that the server is running.";
};

export default api;

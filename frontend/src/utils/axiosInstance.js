import axios from "axios";
import { toast } from "react-toastify";

const axiosInstance = axios.create({ baseURL : "http://localhost:5000/api", withCredentials: true});

axiosInstance.interceptors.response.use((response) => response,(error) => {
    if (error.response && error.response.status === 500) {
        toast.error("Session expired. Please log in again.");
        localStorage.removeItem("authUser");
        window.location.href = "/login";
    }
    return Promise.reject(error);
})

export default axiosInstance;

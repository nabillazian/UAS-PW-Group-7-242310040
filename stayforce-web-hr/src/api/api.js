import axios from "axios";

const BASE_URL = "http://localhost:5000/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// REQUEST INTERCEPTOR - Tambahkan token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// RESPONSE INTERCEPTOR - Tangani 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/";
    }
    return Promise.reject(error);
  },
);

// AUTH
export const login = (username, password) =>
  api.post("/auth/login", { username, password });

// DASHBOARD
export const getDashboard = () => api.get("/dashboard");

// EMPLOYEES
export const getEmployees = () => api.get("/employees");
export const createEmployee = (data) => api.post("/employees", data);
export const updateEmployee = (id, data) => api.put(`/employees/${id}`, data);
export const deleteEmployee = (id) => api.delete(`/employees/${id}`);

// UPDATE NAMA
export const updateName = (id, name) =>
  api.put(`/employees/${id}/name`, { name });

// UPDATE PROFIL (password & username)
export const updateProfile = (id, data) => api.put(`/profile/${id}`, data);

// UPLOAD FOTO PROFIL
export const uploadProfilePicture = (id, formData) =>
  api.post(`/employees/${id}/upload`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// QUESTIONNAIRES
export const getQuestionnaires = () => api.get("/questionnaires");
export const createQuestionnaire = (data) => api.post("/questionnaires", data);
export const updateQuestionnaire = (id, data) =>
  api.put(`/questionnaires/${id}`, data);
export const deleteQuestionnaire = (id) => api.delete(`/questionnaires/${id}`);

// COMPLAINTS
export const getComplaints = () => api.get("/complaints");
export const createComplaint = (data) => api.post("/complaints", data);
export const updateComplaintStatus = (id, status) =>
  api.put(`/complaints/${id}/status`, { status });

// REPORTS
export const getReports = (month, year) => {
  const params = new URLSearchParams();
  if (month) params.append("month", month);
  if (year) params.append("year", year);
  return api.get(`/reports?${params.toString()}`);
};

// EMPLOYEE DETAIL
export const getEmployeeDetail = (id) => api.get(`/employees/${id}/detail`);

export default api;

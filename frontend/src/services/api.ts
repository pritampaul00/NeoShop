// import axios from "axios";
// import keycloak from "../auth/keycloak";

// const api = axios.create({
//   baseURL: "http://localhost:8222",
//   headers: {
//     "Content-Type": "application/json",
//   },
// });

// api.interceptors.request.use((config) => {
//   if (keycloak.token) {
//     config.headers.Authorization = `Bearer ${keycloak.token}`;
//   }

//   return config;
// });

// export default api;


import axios from "axios";
import keycloak from "../auth/keycloak";

const api = axios.create({
  baseURL: "http://localhost:8222",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  if (keycloak.authenticated) {
    try {
      await keycloak.updateToken(70);

      if (keycloak.token) {
        config.headers.Authorization = `Bearer ${keycloak.token}`;
      }
    } catch (error) {
      console.error("Unable to refresh Keycloak token:", error);
      keycloak.login();
      return Promise.reject(error);
    }
  }

  return config;
});

export default api;

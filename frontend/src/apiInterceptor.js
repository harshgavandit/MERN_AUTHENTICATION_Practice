import axios from "axios";
import { serverUrl } from "./main.jsx";

const serverUrl = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
}

const api = axios.create({
    baseURL: serverUrl,
    withCredentials: true,
});

api.interceptors.request.use(
    (config)=>{
        if(config.method === 'get' || config.method === 'post' || config.method === 'put' || config.method === 'delete') {
            const csrftoken = getCookie('csrfToken');
            if (!csrftoken) {
                config.headers['X-CSRF-Token'] = csrftoken;
            }
        }
        return config;
    },
    error => Promise.reject(error)
);

let isRefreshing = false;
let isRefreshingCSRFToken = false;
let failedQueue = [];
let csrffailedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

const processCSRFQueue = (error, token = null) => {
    csrffailedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    csrffailedQueue = [];
};


api.interceptors.response.use(
    response => response,
    async error => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
            const errorCode = error.response.data?.errorCode || '';
            if (errorCode.startsWith('CSRF_')) {
                if (isRefreshingCSRFToken) {
                    return new Promise((resolve, reject) => {
                        csrffailedQueue.push({ resolve, reject }).then(() => {                            originalRequest._retry = true;
                            resolve(api(originalRequest));
                        }).catch(err => {                            reject(err);
                        });

                    });
                }

                isRefreshingCSRFToken = true;

                try {
                    await axios.post(`${serverUrl}/api/v1/refresh-csrf-token`, {}, { withCredentials: true });
                    processCSRFQueue(null);
                    originalRequest._retry = true;
                    return api(originalRequest);
                } catch (err) {
                    processCSRFQueue(err);
                    return Promise.reject(err);
                }
                finally {                    isRefreshingCSRFToken = false;
                }
            }

            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;
            try {
                const { data } = await axios.post(`${serverUrl}/api/v1/refresh-token`, {}, { withCredentials: true });
                processQueue(null, data.accessToken);
                return api(originalRequest);
            } catch (err) {
                processQueue(err, null);
                return Promise.reject(err);
            }
            finally {
                isRefreshing = false;
            }
        }
        return Promise.reject(error);
    }
);

export default api;

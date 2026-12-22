import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000/api',
  timeout: 10000,
});

export function errorMessage(error) {
  return error.response?.data?.message || 'Unable to reach the API. Check that the backend is running.';
}

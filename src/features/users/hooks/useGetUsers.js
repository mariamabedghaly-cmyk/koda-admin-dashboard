import axios from "axios";

export const token =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhZGZhZmQ1ZTdkOTUwMjgxNzlkNWQ0NyIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MzA1MTc0MiwiZXhwIjoxNzkzNDgzNzQyfQ.QrJ3w_T5GnHIIIjGaYVc3mlo3T6vNWM31nBvWAADO-s";

async function getAllUsers() {
  const { data } = await axios.request({
    url: "https://e-commerce-api-3wara.vercel.app/users/all",
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data;
}

export default function useGetUsers() {
  return getAllUsers();
}

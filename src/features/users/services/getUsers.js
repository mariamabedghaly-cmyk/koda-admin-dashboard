import axios from "axios";

export const token =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhZGZhZmQ1ZTdkOTUwMjgxNzlkNWQ0NyIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MzU1MjcwOCwiZXhwIjoxNzkzOTg0NzA4fQ.goA_J4Af4W0gulUpte_ypMjVbyo4uAa7yAAwW08HvGE";
export default async function getAllUsers() {
  const { data } = await axios.request({
    url: "https://e-commerce-api-3wara.vercel.app/users/all",
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data;
}

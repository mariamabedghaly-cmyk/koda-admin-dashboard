import axios from "axios";

export const token = localStorage.getItem("token") || null;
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

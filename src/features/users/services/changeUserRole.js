import axios from "axios";
import { token } from "./getUsers";

export default async function changeUserRole(userId, role) {
  const request = await axios.request({
    method: "PATCH",
    url: "https://e-commerce-api-3wara.vercel.app/auth/change-role",
    data: { userId, role },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return request;
}

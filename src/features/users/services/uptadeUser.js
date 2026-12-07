import axios from "axios";
import { token } from "./getUsers";

export default async function updateUser(userId, data) {
  const request = await axios.request({
    url: `https://e-commerce-api-3wara.vercel.app/users/${userId}`,
    method: "PATCH",
    data: data,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return request;
}

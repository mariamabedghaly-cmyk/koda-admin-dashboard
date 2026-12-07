import axios from "axios";
import { token } from "./getUsers";

export default async function deleteUser(id) {
  const requset = await axios.request({
    method: "DELETE",
    url: `https://e-commerce-api-3wara.vercel.app/users/${id}`,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return requset;
}

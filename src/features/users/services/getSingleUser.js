import axios from "axios";
import { token } from "./getUsers";

export default async function getSingleUser(userId) {
  const { data } = await axios.request({
    url: `https://e-commerce-api-3wara.vercel.app/users/${userId}`,
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data;
}

import axios from "axios";
import { token } from "./getUsers";

export default async function addNewUser(values) {
  const request = await axios.request({
    method: "POST",
    url: "https://e-commerce-api-3wara.vercel.app/users/add",
    data: values,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return request;
}

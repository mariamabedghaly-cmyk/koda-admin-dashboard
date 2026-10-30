import { useEffect } from "react";
import useGetUsers from "../hooks/useGetUSers";
import "../style/users.css";
export default function UsersScreen() {
  useEffect(() => {
    async function fetchUsers() {
      const getAllUsers = await useGetUsers();
      console.log("DATA",getAllUsers);
    }
    fetchUsers();
  }, []);

  return (
    <>
      <div className="bg-background p-6 text-text">
        <div className="bg-card p-4">
          <p className="text-text-secondary text-2xl">Testing theme colors</p>
        </div>
      </div>
    </>
  );
}

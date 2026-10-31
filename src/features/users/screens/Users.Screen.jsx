import { useEffect, useState } from "react";
import useGetUsers from "../hooks/useGetUSers";
import "../style/users.css";

import ManageUsers from "../components/ManageUsers";
import AddUser from "../components/AddUser";
import useToggle from "../../../hooks/useToggle";
import { Shield, UserCheck, Users } from "lucide-react";
import UserCard from "../components/UserCard";
import UsersTabel from "../components/UsersTabel";
import { AnimatePresence, motion } from "motion/react";
export default function UsersScreen() {
  const [allUsers, setAllUsers] = useState(null);
  useEffect(() => {
    async function fetchUsers() {
      const getAllUsers = await useGetUsers();
      console.log("DATA", getAllUsers);
      setAllUsers(getAllUsers);
    }
    fetchUsers();
  }, []);
  const [isDark, setIsDark] = useState(false);
  const { isOpen, setIsopen, toggle } = useToggle();
  const cards = [
    {
      title: "Total Users",
      count: allUsers?.count ?? 0,
      Icon: Users,
    },
    {
      title: "Admins",
      count: allUsers?.users.filter((e) => e.role === "admin").length ?? 0,
      Icon: Shield,
    },
    {
      title: "Customers",
      count: allUsers?.users.filter((e) => e.role === "customer").length ?? 0,
      Icon: Users,
    },
    {
      title: "Verified",
      count: allUsers?.users.filter((e) => e.isVerified).length ?? 0,
      Icon: UserCheck,
    },
  ];

  const [search, setSearch] = useState("");
  return (
    <>
      <section className="p-4 border bg-background space-y-6">
        <button
          className="text-text bg-cyan font-bold rounded-xl p-4 cursor-pointer"
          onClick={() => {
            setIsDark(!isDark);
            document.documentElement.classList.toggle("dark");
          }}
        >
          {isDark ? "Light" : "Dark"}
        </button>
        <ManageUsers search={search} setSearch={setSearch} toggle={toggle} />

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0 ,y:-20}}
              animate={{ opacity: 1 ,y:0}}
              exit={{ opacity: 0 ,y:-30}}
              transition={{ duration: 0.3 }}
            >
              <AddUser setIsopen={setIsopen} />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {cards.map((e, i) => (
            <UserCard key={i} card={e} />
          ))}
        </div>
        <UsersTabel users={allUsers?.users} search={search} />
      </section>
    </>
  );
}

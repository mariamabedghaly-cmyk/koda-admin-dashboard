import { useCallback, useEffect, useState } from "react";
import "../style/users.css";
import ManageUsers from "../components/ManageUsers";
import AddUser from "../components/AddUser";
import useToggle from "../../../hooks/useToggle";
import { Loader2, Shield, UserCheck, Users } from "lucide-react";
import UserCard from "../components/UserCard";
import UsersTabel from "../components/UsersTabel";
import { AnimatePresence, motion } from "motion/react";
import getAllUsers from "../services/getUsers";
import { toast } from "react-toastify";
import UpdateUserModal from "../components/UpdateUserModal";
export default function UsersScreen() {
  const [allUsers, setAllUsers] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [userId, setUserId] = useState(null);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const fetchUsers = await getAllUsers();
      setAllUsers(fetchUsers);
    } catch (error) {
      toast.error(error.response?.data?.message, {
        toastId: "fetch-users-error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);
  const [isDark, setIsDark] = useState(false);
  const { isOpen, setIsopen, toggle } = useToggle();
  const {
    isOpen: isUpdateOpen,
    setIsopen: setIsUpdateOpen,
    toggle: toggleUpdate,
  } = useToggle();
  const cards = [
    {
      title: "Total Users",
      count: allUsers?.count ?? 0,
      Icon: Users,
    },
    {
      title: "Admins",
      count: allUsers?.users?.filter((e) => e.role === "admin").length ?? 0,
      Icon: Shield,
    },
    {
      title: "Customers",
      count: allUsers?.users?.filter((e) => e.role === "customer").length ?? 0,
      Icon: Users,
    },
    {
      title: "Verified",
      count: allUsers?.users?.filter((e) => e.isVerified).length ?? 0,
      Icon: UserCheck,
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 h-screen">
        <h2 className="text-2xl">Loading</h2>
        <Loader2 size={35} className="animate-spin" />
      </div>
    );
  }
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
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <AddUser setIsopen={setIsopen} refetchUsers={fetchUsers} />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {cards.map((e, i) => (
            <UserCard key={i} card={e} />
          ))}
        </div>
        <UsersTabel
          users={allUsers?.users}
          search={search}
          toggleUpdate={toggleUpdate}
          refetchUsers={fetchUsers}
          setUserId={setUserId}
        />
        {isUpdateOpen && (
          <UpdateUserModal
            setIsUpdateOpen={setIsUpdateOpen}
            userId={userId}
            refetchUsers={fetchUsers}
          />
        )}
      </section>
    </>
  );
}

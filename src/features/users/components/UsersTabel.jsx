import {
  CheckCircle2,
  Pen,
  ShieldCheckIcon,
  XIcon,
  Trash,
  Loader2,
} from "lucide-react";
import { useEffect, useState } from "react";
import deleteUser from "../services/deleteUser";
import changeUserRole from "../services/changeUserRole";
import getAllUsers from "../services/getUsers";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

export default function UsersTabel({
  users,
  search,
  refetchUsers,
  toggleUpdate,
  setUserId,
}) {
  const [usersShown, setUsersShown] = useState(users);

  const [loadDeletedId, setLoadingDeletedId] = useState(null);
  const [roleUpdatingId, setRoleUpdatingId] = useState(null);

  useEffect(() => {
    if (!users) return;

    const result = search.trim()
      ? users?.filter((e) =>
          e.username.toLowerCase().includes(search.trim().toLowerCase()),
        )
      : users;

    setUsersShown(result);
  }, [users, search]);

  const handleDelete = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      theme: `${document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light"}`,
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          setLoadingDeletedId(id);
          const response = await deleteUser(id);
          if (response?.data.success) {
            Swal.fire({
              title: "Deleted!",
              text: "Your file has been deleted.",
              theme: `${document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light"}`,
              icon: "success",
            });
            toast.success(response?.data?.message);
            await refetchUsers();
          }
        } catch (error) {
          toast.error(
            error?.response?.data?.message || "Could not delete this user"
          );
        } finally {
          setLoadingDeletedId(null);
        }
      }
    });
  };

  const handleChangeRole = async (user) => {
    const nextRole = user.role === "admin" ? "customer" : "admin";

    const confirmation = await Swal.fire({
      title: "Change role?",
      text: `${user.username} will become ${nextRole}.`,
      icon: "question",
      theme: `${document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light"}`,
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: `Make ${nextRole}`,
    });

    if (!confirmation.isConfirmed) {
      return;
    }

    setRoleUpdatingId(user._id);

    let apiMessage = "";

    try {
      const response = await changeUserRole(user._id, nextRole);
      apiMessage = response?.data?.message || "";
    } catch (error) {
      apiMessage = error.response?.data?.message || "";
    }

    try {
      const data = await getAllUsers();
      const updated = data?.users?.find((e) => e._id === user._id);

      if (updated?.role === nextRole) {
        toast.success(`${user.username} is now ${nextRole}`);
      } else {
        toast.error(apiMessage || `The role of ${user.username} was not changed`);
      }

      await refetchUsers();
    } catch (error) {
      toast.error(apiMessage || "The role was not changed");
    } finally {
      setRoleUpdatingId(null);
    }
  };

  if (!users) {
    return null;
  }

  if (!usersShown || usersShown?.length === 0) {
    return (
      <h2 className="text-2xl text-center font-bold text-text">Not Found</h2>
    );
  }

  return (
    <div className="overflow-auto scrollbar-thin scrollbar-thumb-cyan max-h-200 w-full">
      <table className="w-full rounded-2xl shadow-2xl">
        <thead className="sticky top-0 z-10">
          <tr className="bg-table-header *:p-4 *:text-sm rounded-xl">
            <th className="text-text/80 text-start">User</th>
            <th className="text-text/80 text-start">Role</th>
            <th className="text-text/80 text-start">Verified</th>
            <th className="text-text/80 text-start">Actions</th>
          </tr>
        </thead>
        <tbody className="*:p-4">
          {usersShown?.map((e) => (
            <tr key={e._id} className="*:p-4 *:bg-card">
              {/* Name */}
              <td>
                <div className="flex gap-4 items-center">
                  <div className="image size-12 rounded-full overflow-hidden">
                    <img
                      src="https://cdn-icons-png.flaticon.com/512/149/149071.png"
                      alt={e.username}
                    />
                  </div>
                  <div>
                    <h3 className="text-text font-semibold text-sm">
                      {e.username}
                    </h3>
                    <span className="text-text-secondary text-xs">
                      {e.email}
                    </span>
                  </div>
                </div>
              </td>
              {/* Role */}
              <td>
                <div
                  className={`px-4 rounded-xl w-fit ${e.role === "admin" ? "bg-admin-bg text-admin-text" : "bg-user-bg text-user-text"}`}
                >
                  {e.role}
                </div>
              </td>
              <td>
                <div
                  className={`px-4 rounded-xl w-fit flex gap-2 ${e.isVerified ? "text-green-600" : "text-red-500"}`}
                >
                  {e.isVerified ? <CheckCircle2 /> : <XIcon />}{" "}
                  {e.isVerified ? "Verified" : "No"}
                </div>
              </td>
              <td>
                <div className="actions flex gap-2">
                  <button
                    onClick={() => {
                      setUserId(e._id);
                      toggleUpdate();
                    }}
                    className="size-8 flex items-center justify-center bg-edit text-white rounded-xl cursor-pointer"
                  >
                    <Pen size={18} />
                  </button>
                  <button
                    disabled={roleUpdatingId === e._id}
                    onClick={() => handleChangeRole(e)}
                    title={e.role === "admin" ? "Make customer" : "Make admin"}
                    className="size-8 flex items-center justify-center bg-role text-white rounded-xl cursor-pointer"
                  >
                    {roleUpdatingId === e._id ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <ShieldCheckIcon size={18} />
                    )}
                  </button>
                  <button
                    disabled={loadDeletedId === e._id}
                    onClick={() => handleDelete(e._id)}
                    className="size-8 flex items-center justify-center bg-delete text-white rounded-xl cursor-pointer"
                  >
                    {loadDeletedId === e._id ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <Trash size={18} />
                    )}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

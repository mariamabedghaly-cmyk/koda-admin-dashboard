import { Loader2, XIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import getSingleUser from "../services/getSingleUser";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import updateSchema from "../schema/updateSchema";
import updateUser from "../services/uptadeUser";

export default function UpdateUserModal({
  setIsUpdateOpen,
  refetchUsers,
  userId,
}) {
  const [userData, setUserData] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(updateSchema),
  });

  const onSubmit = async (values) => {
    try {
      const response = await updateUser(userId, values);

      if (response?.data.success) {
        toast.success(response?.data?.message);
        reset();
        setIsUpdateOpen(false);
        await refetchUsers();
      } else {
        toast.error(response?.data?.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message);
    }
  };

  const fetchUserData = async (userId) => {
    if (!userId) return;
    try {
      const request = await getSingleUser(userId);
      setUserData(request.user);
    } catch (error) {
      toast.error("Failed to fetch user data");
    }
  };

  useEffect(() => {
    fetchUserData(userId);
  }, [userId]);

  if (!userData) {
    return (
      <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
        <div className="modal p-6 rounded-xl bg-card">
          <div className="flex items-center justify-center gap-4">
            <Loader2 size={24} className="animate-spin" />
            <h3 className="text-text font-bold">Loading User Data...</h3>
          </div>
        </div>
      </div>
    );
  }
  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
        <div key={userData?._id} className="modal p-6 rounded-xl bg-card">
          <div className="header flex justify-between items-center w-xs md:w-md lg:w-xl border-b-2 border-text/10 pb-4 mb-4">
            <h3 className="text-text font-bold">Edit User</h3>
            <button
              onClick={() => setIsUpdateOpen(false)}
              className="size-8 cursor-pointer p-2 border border-gray-700 rounded-xl text-text flex items-center justify-center"
            >
              <XIcon />
            </button>
          </div>
          {/* form */}
          <form
            className="flex flex-col gap-4"
            onSubmit={handleSubmit(onSubmit)}
          >
            <div className="flex flex-col gap-1">
              <label htmlFor="username" className="text-text-secondary text-sm">
                Username
              </label>
              <input
                type="text"
                name="username"
                id="username"
                defaultValue={userData?.username}
                {...register("username")}
                className="input p-4!"
                placeholder="Enter username"
              />
              {errors.username && (
                <span className="text-red-500 text-sm">
                  {errors.username.message}
                </span>
              )}
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="phone" className="text-text-secondary text-sm">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                defaultValue={userData?.phone}
                id="phone"
                {...register("phone")}
                className="input p-4!"
                placeholder="Enter phone number"
              />
              {errors.phone && (
                <span className="text-red-500 text-sm">
                  {errors.phone.message}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="avatar" className="text-text-secondary text-sm">
                Avatar
              </label>
              <input
                type="text"
                name="avatar"
                defaultValue={userData?.avatar}
                id="avatar"
                {...register("avatar")}
                className="input p-4!"
                placeholder="Enter avatar URL"
              />
              {errors.avatar && (
                <span className="text-red-500 text-sm">
                  {errors.avatar.message}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="flex justify-center items-center bg-cyan text-white hover:bg-cyan-600 w-full py-3 rounded-xl font-semibold cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                "Update User"
              )}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

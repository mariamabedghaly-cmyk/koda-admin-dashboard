import {
  UserPlus,
  X,
  LockKeyhole,
  Mail,
  Phone,
  User,
  Loader2,
} from "lucide-react";
import { useForm } from "react-hook-form";
import schema from "../schema/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";   
import addNewUser from "../services/addNewUser";

export default function AddUser({ setIsopen, refetchUsers }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values) => {
    try {
      const response = await addNewUser(values);

      if (response?.data?.success) {
        reset();
        toast.success(response?.data?.message);
        setIsopen(false);
        await refetchUsers();
      } else {
        toast.error(response?.data?.message || "Failed to add user");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          "Could not create this user. Check the details and your permissions."
      );
    }
  };
  return (
    <div
      className={`w-full rounded-xl border border-text/10 bg-card shadow-xl shadow-black/5 overflow-hidden`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-5 md:p-6 bg-cyan-50 dark:bg-cyan-800/20 border-b border-cyan/15">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center p-2 rounded-xl bg-cyan text-white shadow-md shadow-cyan/20">
            <UserPlus size={23} />
          </div>

          <div>
            <h3 className="text-black font-bold">Create New User</h3>
            <p className="text-text-secondary text-xs mt-1">
              Add a new member to your dashboard
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label="Close"
          onClick={() => setIsopen(false)}
          className="flex items-center justify-center size-9 rounded-lg text-text-secondary hover:bg-black/5 dark:hover:bg-white/10 hover:text-red-500 transition-colors cursor-pointer"
        >
          <X size={20} />
        </button>
      </div>

      {/* Form */}
      <div className="p-5 md:p-7">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-col md:flex-row gap-4 *:flex-1">
            {/* Username */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="username"
                className="text-text text-sm font-medium"
              >
                Username <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                />
                <input
                  type="text"
                  id="username"
                  name="username"
                  placeholder="e.g. john_doe"
                  className="input"
                  {...register("username")}
                />
              </div>
              {errors.username && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.username?.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-text text-sm font-medium">
                Email <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                />
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="e.g. john@gmail.com"
                  className="input"
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.email?.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="password"
                className="text-text text-sm font-medium"
              >
                Password <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                />
                <input
                  type="password"
                  id="password"
                  name="password"
                  placeholder="Enter a secure password"
                  className="input"
                  {...register("password")}
                />
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.password?.message}
                </p>
              )}
            </div>

            {/* Phone */}
            <div className="flex flex-col gap-2">
              <label htmlFor="phone" className="text-text text-sm font-medium">
                Phone <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Phone
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                />
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  placeholder="+20 115 6268 956"
                  className="input"
                  {...register("phone")}
                />
              </div>
              {errors.phone && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.phone?.message}
                </p>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-5 border-t border-text/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-text-secondary text-xs">
              <span className="text-red-500">*</span> Required fields
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsopen(false)}
                className="px-5 h-10 rounded-xl border border-text/15 text-text-secondary text-sm font-medium hover:bg-text/5 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center justify-center gap-2 px-5 h-10 rounded-xl bg-cyan text-white text-sm font-semibold shadow-md shadow-cyan/20 hover:brightness-95 active:scale-[0.98] transition-all cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <>
                    <UserPlus size={17} />
                    Create User
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

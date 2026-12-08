import { Search, UserPlus } from "lucide-react";
export default function ManageUsers({toggle,setSearch,search}) {

  return (
    <div className="header p-5 py-6 rounded-xl shadow-md bg-card flex flex-col gap-4 md:flex-row md:justify-between md:items-center">
      <div className="heading">
        <span className="text-cyan">User Managment</span>
        <h1 className="text-text text-3xl font-bold">Manage Users</h1>
      </div>
      <div className="flex flex-col md:flex-row gap-4">
        <div className="search relative">
          <input
            type="text"
            name="search"
            value={search}
            onChange={(e)=>setSearch(e.target.value)}
            className="input"
            placeholder="Search Users"
          />
          <Search
            size={18}
            className="absolute top-1/2 -translate-y-1/2 left-2 text-text"
          />
        </div>
        <button
          onClick={toggle}
          className="bg-cyan flex gap-2 items-center justify-center px-4 py-2 rounded-xl text-white font-semibold "
        >
          <UserPlus className="text-white" /> Add User
        </button>
      </div>
    </div>
  );
}

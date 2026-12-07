import z from "zod";

const schema = z.object({
  username: z
    .string()
    .nonempty("Username is required")
    .min(3, "Username must be at least 3 characters long"),
  email: z.email("Invalid email address").nonempty("Email is required"),
  password: z
    .string()
    .nonempty("Password is required")
    .min(6, "Password must be at least 6 characters long"),
  phone: z
    .string()
    .nonempty("Phone is required")
    .regex(/^01[0125][0-9]{8}$/, "Invalid phone number"),
});

export default schema;

import z from "zod";

const updateSchema = z.object({
  username: z
    .string()
    .nonempty("Username is required")
    .min(3, "Username must be at least 3 characters long"),
  phone: z
    .string()
    .nonempty("Phone number is required")
    .regex(/^01[0125][0-9]{8}$/, "Invalid Egyptian phone number"),
  avatar: z.url("Avatar must be a valid URL").optional(),
});

export default updateSchema;
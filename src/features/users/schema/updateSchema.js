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
  avatar: z
    .string()
    .trim()
    .optional()
    .refine(
      (value) => !value || /^(https?:\/\/|data:image\/)/.test(value),
      "Avatar must be an image URL or an uploaded image",
    ),
});

export default updateSchema;
import z from "zod";

const schema = z.object({
    username:z.string().nonempty("Username is required").min(3,"Username must be at least 3 characters long"),
    email:z.string().nonempty("Email is required").email("Invalid email address"),
    password:z.string().nonempty("Password is required").min(6,"Password must be at least 6 characters long"),
    phone:z.string().nonempty("Phone is required").regex(/^01[0125][0-9]{8}$/,"Invalid phone number"),
})

export default schema
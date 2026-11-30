import { redirect } from "next/navigation";

/** The dispatcher console moved into the staff console. */
export default function DispatchRedirect() {
  redirect("/admin/jobs");
}

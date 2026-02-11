import { redirect } from "next/navigation";

export default function StartPage() {
  redirect("/api/dev-start");
}

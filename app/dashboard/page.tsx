import { Metadata } from "next";
import App from "@/components/dashboard/figma/App";

export const metadata: Metadata = {
  title: "Mechowarts | Dashboard",
  description: "Dashboard has everything a student needs",
};

export default function Dashboard() {
  return <App />;
}

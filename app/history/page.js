import AccountScreen from "@/components/AccountScreen";

export const metadata = {
  title: "Search history",
  description: "Review and rerun your recent product searches.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SearchHistoryPage() {
  return <AccountScreen section="history" />;
}

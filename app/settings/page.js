import AccountScreen from "@/components/AccountScreen";

export const metadata = {
  title: "Settings",
  description: "Manage your Verisk profile and password.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SettingsPage() {
  return <AccountScreen section="settings" />;
}

import AuthForm from "@/components/AuthForm";

export const metadata = {
  title: "Log in",
  description: "Log in to your Verisk account.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}

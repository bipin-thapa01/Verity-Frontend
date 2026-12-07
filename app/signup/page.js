import AuthForm from "@/components/AuthForm";

export const metadata = {
  title: "Create an account",
  description: "Create an account to manage your Verisk profile and searches.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SignupPage() {
  return <AuthForm mode="signup" />;
}

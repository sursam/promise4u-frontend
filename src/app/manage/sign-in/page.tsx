import SignInForm from "@/components/backend/Authentication/SignInForm";
export const metadata = {
  title: "Sign In",
  description: "Sign in to your Promise4u admin account.",
};
export default function Page() {
  return (
    <SignInForm />
  );
}

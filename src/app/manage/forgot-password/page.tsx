import ForgotPasswordForm from "@/components/backend/Authentication/ForgotPasswordForm";

export const metadata = {
  title: "Reset your password",
  description: "Recover access to your Promise4u admin account.",
};

export default function Page() {
  return (
    <ForgotPasswordForm />
  );
}

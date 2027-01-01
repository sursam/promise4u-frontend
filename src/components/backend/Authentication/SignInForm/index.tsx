"use client";

import Form from '@/components/backend/Forms/ValidatedForm';
import { useEffect, useState } from "react";
import { Row, Col, Spinner, Card, InputGroup } from "react-bootstrap";
import Link from "@/navigation/Link";
import Image from "next/image";
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { signIn } from "next-auth/react";
// import { useSession } from "next-auth/react";
import { useRouter } from "@/navigation";
import { toast } from "react-toastify";
import { Eye, EyeSlash } from 'react-bootstrap-icons';

const REMEMBER_EMAIL_KEY = "promise4u_login_email";
const validationSchema = Yup.object({
  email: Yup.string().trim().required('Email is required').email('Invalid email format'),
  password: Yup.string().required('Password is required'),
});

const SignInForm = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const { register, handleSubmit, setValue, setError, formState: { errors } } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    const rememberedEmail = window.localStorage.getItem(REMEMBER_EMAIL_KEY);
    if (rememberedEmail) {
      setValue('email', rememberedEmail);
      setRememberMe(true);
    }
  }, [setValue]);

  const onSubmit = async ({ email, password }: Yup.InferType<typeof validationSchema>) => {
    if (loading) return;
    setLoading(true);
    try {
      const response = await signIn("credentials", { email, password, redirect: false, });
      if (!response || response.error) {
        let message = 'Unable to sign in. Please check your credentials and try again.';
        if (response?.error) {
          try {
            const detail = JSON.parse(response.error);
            if (typeof detail.message === 'string') message = detail.message;
          } catch {
            message = response.error === 'CredentialsSignin' ? 'Email or password is incorrect.' : 'The sign-in service is unavailable. Please try again shortly.';
          }
        }
        setError('password', { type: 'manual', message });
        setLoading(false);
      } else {
        if (rememberMe) {
          window.localStorage.setItem(REMEMBER_EMAIL_KEY, email);
        } else {
          window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
        toast.success('Successfully logged in');
        router.push('/dashboard');
      }
    } catch (error) {
      setError('password', { type: 'manual', message: 'The sign-in service is unavailable. Please try again shortly.' });
      setLoading(false);
    }
  }; 
  return (
    <>
      <div className="auth-main-content auth-sign-in m-auto m-1230 px-3">
        <Row className="align-items-center">
          <Col lg={12}>
            <div className="min-vw-25 mw-380 ms-lg-auto">
              <div className="mb-4 text-center">
                <Image
                  src="/branding/promise4u-transparent.png"
                  className="auth-panel-logo"
                  alt="Promise4u Care Services Pvt Ltd"
                  width={260}
                  height={96}
                />
              </div>

              <Card className="bg-white border-0 rounded-3 mb-4 shadow-lg">
                <Card.Body className="p-5">

                  <h1 className="fs-24 mb-2 text-center">Sign in to Promise4u</h1>
                  <p className="fw-medium fs-14 mb-4 text-center">
                    Use your admin account to manage the website and respond to care enquiries.
                  </p>

                  <Form onSubmit={handleSubmit(onSubmit)} className="client-form-page-card">
                    <Form.Group className="mb-3">
                      <label htmlFor="admin-sign-in-email" className="label text-secondary">Email Address</label>
                      <Form.Control
                        id="admin-sign-in-email"
                        type="email"
                        className={`${errors.email ? 'is-invalid' : ''}`}
                        placeholder="you@example.com"
                        required {...register('email')}
                        autoComplete="username"
                      />
                      <div className="invalid-feedback">{errors.email?.message?.toString()}</div>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <label htmlFor="admin-sign-in-password" className="label text-secondary">Password</label>
                      <InputGroup className={errors.password ? 'is-invalid' : ''}>
                        <Form.Control
                            id="admin-sign-in-password"
                            required {...register('password')}
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                        />
                        <button
                          type="button"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="password-toggle"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {!showPassword ? <EyeSlash /> : <Eye />}
                        </button>
                      </InputGroup>
                      <div className="invalid-feedback">{errors.password?.message?.toString()}</div>
                    </Form.Group>

                    <Form.Group className="mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
                      <Form.Check
                        type="checkbox"
                        id="remember-me"
                        name="rememberMe"
                        label="Remember me"
                        checked={rememberMe}
                        onChange={event => setRememberMe(event.target.checked)}
                      />
                      <Link href="/forgot-password" className="fw-medium text-primary text-decoration-none text-green">
                        Forgot Password?
                      </Link>
                    </Form.Group>

                    <Form.Group className="mt-4">
                      <button
                        type="submit"
                        className="btn btn-primary btn-orange fw-medium py-2 px-3 w-100"
                        disabled={loading}
                      >
                        <div className="d-flex align-items-center justify-content-center py-1">
                          {loading ? (
                            <>
                              <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                              <span className="ms-2">Please Wait...</span>
                            </>
                          ) : (
                            <>
                              <span className="material-symbols-outlined fs-20 text-white me-2">
                                login
                              </span>
                              <span>Sign In</span>
                            </>
                          )}
                        </div>
                      </button>
                    </Form.Group>
                  </Form>
                </Card.Body>
              </Card>
            </div>
          </Col>
        </Row>
      </div>
    </>
  );
};

export default SignInForm;

"use client";

import Form from '@/components/backend/Forms/ValidatedForm';
import { useState, useEffect } from "react";
import { Row, Col, InputGroup } from "react-bootstrap";
import Link from "@/navigation/Link";
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { forgotPassword } from "@/redux/features/dataSlice";
import { useAppDispatch } from '@/redux/hooks';
import { toast } from "react-toastify";
import { useRouter } from "@/navigation";
import { signOut } from "next-auth/react";
import OTPInput from "../../Apps/FormFields/OTPInput";
import { Eye, EyeSlash } from 'react-bootstrap-icons';
import { useSelector } from "react-redux";

interface ChangePasswordProps {
    email: string;
    newPassword: string;
    confirmPassword: string;
    otp: string;
    uuid: string;
}

const ChangePassword = () => {
  const userInfo = useSelector((state:any) => state.auth?.session?.user);
  const [loading, setLoading] = useState(false);
  const dispatch = useAppDispatch();
  const router = useRouter();
  var [state, setState] = useState<ChangePasswordProps>({
    email: userInfo?.email,  
    newPassword: '',
    confirmPassword: '',
    otp: '',
    uuid: userInfo?.uuid
  });
  var { email, newPassword, confirmPassword } = state;
  const [showVerification, setShowVerification] = useState<boolean>(false);
  const [apiOtp, setApiOtp] = useState('');
  const [showResetPassword, setShowResetPassword] = useState<boolean>(false); // State to control reset password section visibility
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false); // State for new password visibility
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [forgotOtpTimer, setForgotOtpTimer] = useState(0);

  useEffect(() => {
    // console.log(userInfo);
    setState(prevState => ({
      ...prevState,
      email: userInfo?.email,
      uuid: userInfo?.uuid
    }));        
  }, [userInfo]);

  const handleChange = (event) => {    
    const { name, value } = event.target;
    setState(prevState => ({
      ...prevState,
      [name]: value,
    }));
    // trigger(name);
  };

  var validationObject: any;
  if (!showVerification) {
      validationObject = {
          newPassword: Yup.string()
              .required('New password is required')
              .matches(
                  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})/,
                  "Password must Contain minimum of 8 Characters, One Uppercase, One Lowercase, One Number and One Special Case Character"
              ),
          confirmPassword: Yup.string()
              .required('Confirm password is required')
              .oneOf([Yup.ref('newPassword')], "Confirm password doesn't match")
      };
  }
  if (showVerification) {
      validationObject = {
          otp: Yup.string()
              .required('OTP is required')
              .matches(/^[0-9]+$/, "OTP must contain only digits")
              .min(4, 'OTP must be exactly 4 digits')
              .max(4, 'OTP must be exactly 4 digits'),
      };
  }
  const validationSchema = Yup.object().shape(validationObject);

  var formOptions = { resolver: yupResolver(validationSchema) };
  var { register, handleSubmit, reset, formState: { errors }, setError, clearErrors, trigger } = useForm(formOptions);

  const submitForm = () => {    
    clearErrors() 
    reset(state)
  }

  const onSubmit = async (formData) => {
    setLoading(true);
    try {
      var response:any;
      if (!showVerification) {
          const payload: any = {
              "email": formData.email,
          }
          response = await dispatch(forgotPassword(payload)).unwrap();
          if (response?.status === true) {
              const { message, otp } = response;
              // resetForm();
              setApiOtp(otp);
              setShowVerification(true);
              setForgotOtpTimer(60);
              // if (forgotOtpIntervalRef.current) clearInterval(forgotOtpIntervalRef.current);
              setInterval(() => {
                setForgotOtpTimer((t) => (t <= 1 ? 0 : t - 1));
              }, 1000);
              toast.success(message);
          } else {
              // toast.error(response?.message);
              setError("confirmPassword", { type: "manual", message: response?.message });
          }
      }
      if (showVerification) {
        const payload: any = {
          "email": formData.email,
          "otp": formData.otp,
        }
        response = await dispatch(forgotPassword(payload)).unwrap();
        if (response?.status === true) {
          const payloadPass: any = {
            "email": formData.email,
            "uuid": formData.uuid,
            "password": formData.newPassword,
            "confirm_password": formData.confirmPassword,
          }
          response = await dispatch(forgotPassword(payloadPass)).unwrap();
          if (response?.status === true) {
            const { message } = response;
            toast.success(message);
            setTimeout(() => {
              signOut({ callbackUrl: "/manage/sign-in" });
            }, 2000);
          } else {
            toast.error(response?.message);
          }
          // resetForm();
        } else {
          setError("otp", { type: "manual", message: response?.message });
        }
      }
    } catch (error) {
        setError("email", { type: "manual", message: error?.message || "Send failed" });
        console.error("Error sending change password otp:", error);
    } finally {
        setLoading(false);
    }
  };
  const resetForm = () => {
      clearErrors();
      setState(prevState => ({
          ...prevState,
          email: '',
          newPassword: '',
          confirmPassword: '',
          otp: '',
      }));
      setLoading(false);
  } 
  const resendOtp = async () => {
        setLoading(true);
        clearErrors();
        const payload: any = {
            "email": email,
        }
        const response = await dispatch(forgotPassword(payload)).unwrap();
        if (response?.status === true) {
            const { otp } = response;
            setApiOtp(otp);
            setForgotOtpTimer(60);
            setInterval(() => {
              setForgotOtpTimer((t) => (t <= 1 ? 0 : t - 1));
            }, 1000);
            toast.success("OTP sent again to your email Id");
        } else {
            setError("otp", { type: "manual", message: response?.message });
        }
        setLoading(false);
  };
  const handleOTPComplete = (otpValue) => {
    // console.log('OTP Entered:', otpValue);
    clearErrors();
    setState(prevState => ({
        ...prevState,
        otp: otpValue
    }));
  };
  return (
    <>
      <Form onSubmit={handleSubmit(onSubmit)}>
        <Row>
          <Col lg={4}>
            {!showVerification && (
              <Row>
                <Col lg={12}>
                  <Form.Group className="mb-4">
                    <label className="label text-secondary">New Password</label>
                    <InputGroup className={errors.newPassword ? 'is-invalid' : ''}>
                      <Form.Control
                          required {...register('newPassword', { onChange: handleChange })}
                          value={newPassword}
                          type={showNewPassword ? 'text' : 'password'}
                          placeholder="*********"
                      />
                      <InputGroup.Text onClick={() => setShowNewPassword(!showNewPassword)}>
                        {!showNewPassword ? <EyeSlash /> : <Eye />}
                      </InputGroup.Text>
                    </InputGroup>                                
                    <div className="invalid-feedback">{errors.newPassword?.message?.toString()}</div>
                  </Form.Group>
                </Col>

                <Col lg={12}>
                  <Form.Group className="mb-4">
                    <label className="label text-secondary">Confirm Password</label>
                    <InputGroup className={errors.confirmPassword ? 'is-invalid' : ''}>
                      <Form.Control
                          required {...register('confirmPassword', { onChange: handleChange })}
                          value={confirmPassword}
                          type={showConfirmPassword ? 'text' : 'password'}
                          placeholder="*********"
                      />
                      <InputGroup.Text onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                        {!showConfirmPassword ? <EyeSlash /> : <Eye />}
                      </InputGroup.Text>
                    </InputGroup>
                    <div className="invalid-feedback">{errors.confirmPassword?.message?.toString()}</div>
                  </Form.Group>
                </Col>

                <Col lg={12}>
                  <Form.Group className="form-group d-flex gap-3 align-items-center">
                    <button type='submit' className={`btn btn-primary py-2 px-4 fw-medium fs-16 ${loading ? 'loading disabled' : ''}`} onClick={submitForm}>
                      {" "}
                      <i className="ri-check-line text-white fw-medium"></i> Change
                      Password
                    </button>
                  </Form.Group>
                </Col>
              </Row>
            )}
            {showVerification && (
              <Row>
                <Col lg={12}>
                  <Form.Group className="mb-4">
                      <p>
                          We sent a 4-digit OTP to your email Id <br /> <strong>{email}</strong> (OTP: {apiOtp})
                      </p>
                      <Form.Group>
                          <OTPInput className={errors.otp ? 'is-invalid' : ''} length={4} onComplete={handleOTPComplete} />
                          <div className="invalid-feedback">{errors.otp?.message?.toString()}</div> 
                      </Form.Group>
                  </Form.Group>
                </Col>
                <Col lg={12}>
                  <Form.Group className="form-group d-flex gap-3 align-items-center mb-4">
                      <button type='submit' className={`${loading ? 'loading disabled' : ''} btn btn-primary btn-orange py-2 px-4 fw-medium fs-16`} onClick={submitForm}>
                        {" "}
                        <i className="ri-check-line text-white fw-medium"></i> Validate
                      </button>
                  </Form.Group>
                </Col>
                <Col lg={12}>
                  <Form.Group className="d-flex justify-content-between align-items-end flex-wrap">
                      <Form.Group>
                          <p>
                            {forgotOtpTimer > 0 ? (
                              <span className="text-muted">
                                Resend OTP in <span className="text-danger fw-bold">{forgotOtpTimer}s</span>
                              </span>
                            ) : (
                              <>
                                Didn’t receive OTP?{' '}
                                <Link href="#" className="fw-medium text-primary text-decoration-none text-green" onClick={resendOtp}>
                                  Resend
                                </Link>
                              </>
                            )}
                          </p>
                      </Form.Group>
                  </Form.Group>
                </Col>
              </Row>
            )}
          </Col>
        </Row>
      </Form>
    </>
  );
};

export default ChangePassword;

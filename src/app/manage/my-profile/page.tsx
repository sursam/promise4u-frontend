"use client";

import Form from '@/components/backend/Forms/ValidatedForm';
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import { Button, Card, Col, InputGroup, Row, Spinner } from "react-bootstrap";
import { Info } from "lucide-react";
import { toast } from "react-toastify";
import { fetchProfile, updateProfile } from "@/redux/features/dataSlice";
import { useAppDispatch } from "@/redux/hooks";

const defaultProfile = {
  firstName: "",
  lastName: "",
  businessName: "",
  designation: "",
  email: "",
  phone: "",
  preferredContactMethod: "",
  bio: "",
  location: "",
  password: "",
  confirmPassword: "",
};

const passwordRule = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

const getFileUrl = (filePath?: string) => {
  if (!filePath) return "/manage/images/administrator.jpg";
  if (filePath.startsWith("/uploads")) {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    const apiOrigin = apiUrl ? new URL(apiUrl).origin : "";
    return `${apiOrigin}${filePath}`;
  }
  return filePath;
};

export default function Page() {
  const dispatch = useAppDispatch();
  const [profile, setProfile] = useState(defaultProfile);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [existingPhoto, setExistingPhoto] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setIsLoading(true);
        const response = await dispatch(fetchProfile()).unwrap();
        const user = response?.user;
        setProfile({
          firstName: user?.firstName || "",
          lastName: user?.lastName || "",
          businessName: user?.businessName || "",
          designation: user?.designation || "",
          email: user?.email || "",
          phone: user?.phone || "",
          preferredContactMethod: user?.preferredContactMethod || "",
          bio: user?.profile?.bio || "",
          location: user?.profile?.location || "",
          password: "",
          confirmPassword: "",
        });
        setExistingPhoto(getFileUrl(user?.photos?.[0]?.image || user?.profile?.photo));
      } catch (error: any) {
        toast.error(error?.message || "Failed to load profile");
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, [dispatch]);

  useEffect(() => {
    if (!photo) {
      setPhotoPreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(photo);
    setPhotoPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [photo]);

  const updateField = (field: string, value: string) => {
    setProfile((current) => ({ ...current, [field]: value }));
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPhoto(event.target.files?.[0] || null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!profile.firstName.trim()) {
      toast.error("First name is required");
      return;
    }

    if (profile.password || profile.confirmPassword) {
      if (!profile.password || !profile.confirmPassword) {
        toast.error("Password and confirm password are required");
        return;
      }

      if (!passwordRule.test(profile.password)) {
        toast.error("Password must be at least 8 characters and include letters, numbers, and 1 special character");
        return;
      }

      if (profile.password !== profile.confirmPassword) {
        toast.error("Confirm password doesn't match");
        return;
      }
    }

    const formData = new FormData();
    Object.entries(profile).forEach(([key, value]) => {
      if (key !== "email") {
        formData.append(key, value || "");
      }
    });
    if (photo) {
      formData.append("photo", photo);
    }

    try {
      setIsSaving(true);
      const response = await dispatch(updateProfile(formData)).unwrap();
      toast.success(response?.message || "Profile updated successfully");
      const updatedUser = response?.user;
      setExistingPhoto(getFileUrl(updatedUser?.photos?.[0]?.image || updatedUser?.profile?.photo));
      setProfile((current) => ({ ...current, password: "", confirmPassword: "" }));
      setPhoto(null);
    } catch (error: any) {
      toast.error(error?.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="activities-module profile-settings-page">
      <div className="client-projects-header roles-page-header mb-4">
        <div>
          <span className="client-projects-eyebrow">Account</span>
          <h4>My Profile</h4>
          <p>Update your personal profile information.</p>
        </div>
      </div>

      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body className="p-4">
          {isLoading ? (
            <div className="text-center py-5">
              <Spinner animation="border" size="sm" className="me-2" />
              Loading profile...
            </div>
          ) : (
            <div className="client-form-page-card">
              <Form onSubmit={handleSubmit}>
                <div className="activity-form-section">
                  <div className="activity-form-section-title">
                    <span className="material-symbols-outlined">account_circle</span>
                    <div>
                      <h6>Profile Information</h6>
                      <p>Manage your account identity and contact details.</p>
                    </div>
                  </div>
                  <Row className="g-3">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>First Name <span className="required-mark">*</span></Form.Label>
                        <Form.Control required maxLength={99} value={profile.firstName} onChange={(event) => updateField("firstName", event.target.value)} placeholder="First name" />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Last Name</Form.Label>
                        <Form.Control value={profile.lastName} onChange={(event) => updateField("lastName", event.target.value)} placeholder="Last name" />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Email</Form.Label>
                        <Form.Control value={profile.email} readOnly className="bg-light" />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Phone</Form.Label>
                        <Form.Control value={profile.phone} onChange={(event) => updateField("phone", event.target.value)} placeholder="Phone" />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Alias / Business Name</Form.Label>
                        <Form.Control value={profile.businessName} onChange={(event) => updateField("businessName", event.target.value)} placeholder="Alias or business name" />
                      </Form.Group>
                    </Col>
                    {/* <Col md={6}>
                      <Form.Group>
                        <Form.Label>Designation</Form.Label>
                        <Form.Control value={profile.designation} onChange={(event) => updateField("designation", event.target.value)} placeholder="Designation" />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Preferred Contact Method</Form.Label>
                        <Form.Select value={profile.preferredContactMethod} onChange={(event) => updateField("preferredContactMethod", event.target.value)}>
                          <option value="">Select method</option>
                          <option value="Email">Email</option>
                          <option value="Phone">Phone</option>
                        </Form.Select>
                      </Form.Group>
                    </Col> */}
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Address</Form.Label>
                        <Form.Control value={profile.location} onChange={(event) => updateField("location", event.target.value)} placeholder="Address" />
                      </Form.Group>
                    </Col>
                    {/* <Col md={12}>
                      <Form.Group>
                        <Form.Label>Bio</Form.Label>
                        <Form.Control as="textarea" rows={4} value={profile.bio} onChange={(event) => updateField("bio", event.target.value)} placeholder="Short bio" />
                      </Form.Group>
                    </Col> */}
                  </Row>
                </div>

                <div className="activity-form-section">
                  <div className="activity-form-section-title">
                    <span className="material-symbols-outlined">lock</span>
                    <div>
                      <h6>Password</h6>
                      <p>Leave these fields blank to keep your current password.</p>
                    </div>
                  </div>
                  <Row className="g-3">
                    <Col md={6}>
                      <Form.Group>
                      <Form.Label>New Password</Form.Label>
                        <InputGroup className="password-field">
                          <Form.Control
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            value={profile.password}
                            name="password"
                            required={Boolean(profile.password || profile.confirmPassword)}
                            minLength={8}
                            pattern="(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}"
                            onChange={(event) => updateField("password", event.target.value)}
                            placeholder="Password"
                          />
                          <Button
                            type="button"
                            variant="light"
                            className="password-visibility-toggle"
                            onClick={() => setShowPassword((current) => !current)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                          >
                            <span className="material-symbols-outlined">{showPassword ? "visibility" : "visibility_off"}</span>
                          </Button>
                        </InputGroup>
                        <Form.Text className="password-rule-note">
                          <Info size={14} />
                        Leave blank to keep current password, or use at least 8 characters with letters, numbers, and at least one special character.
                        </Form.Text>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                      <Form.Label>Confirm Password</Form.Label>
                        <InputGroup className="password-field">
                          <Form.Control
                            type={showConfirmPassword ? "text" : "password"}
                            autoComplete="new-password"
                            value={profile.confirmPassword}
                            name="confirmPassword"
                            required={Boolean(profile.password || profile.confirmPassword)}
                            onChange={(event) => updateField("confirmPassword", event.target.value)}
                            placeholder="Confirm password"
                          />
                          <Button
                            type="button"
                            variant="light"
                            className="password-visibility-toggle"
                            onClick={() => setShowConfirmPassword((current) => !current)}
                            aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                          >
                            <span className="material-symbols-outlined">{showConfirmPassword ? "visibility" : "visibility_off"}</span>
                          </Button>
                        </InputGroup>
                      </Form.Group>
                    </Col>
                  </Row>
                </div>

                <div className="activity-form-section mb-0">
                  <div className="activity-form-section-title">
                    <span className="material-symbols-outlined">image</span>
                    <div>
                      <h6>User Image</h6>
                      <p>Upload a profile image for your account.</p>
                    </div>
                  </div>
                  <Form.Group>
                    <Form.Label>User Image</Form.Label>
                    <div className="user-image-upload">
                      <Form.Control type="file" accept="image/*" onChange={handlePhotoChange} disabled={isSaving} />
                      {photoPreview || existingPhoto ? (
                        <div className="user-image-preview">
                          <Image src={photoPreview || existingPhoto} alt="Profile preview" width={72} height={72} unoptimized />
                          <div>
                            <span className="preview-title">{photoPreview ? "Image selected" : "Current image"}</span>
                            <span className="preview-subtitle">
                              {photoPreview ? "This image will be used as your profile photo." : "Browse a new image to replace this profile photo."}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <Form.Text className="text-secondary fs-12">Upload a profile image for your account.</Form.Text>
                      )}
                    </div>
                  </Form.Group>
                </div>

                <div className="profile-form-actions d-flex justify-content-end mt-4">
                  <Button type="submit" className="btn-orange" disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <Spinner as="span" animation="border" size="sm" className="me-2" />
                        Saving...
                      </>
                    ) : "Update Profile"}
                  </Button>
                </div>
              </Form>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}

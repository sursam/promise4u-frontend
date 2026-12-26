"use client";

import Form from '@/components/backend/Forms/ValidatedForm';
import RowActions from "@/components/backend/Tables/RowActions";
import { useEffect, useState } from "react";
import { Card, Table, Button, Dropdown, Row, Col, Spinner, InputGroup } from "react-bootstrap";
import Image from "next/image";
import { useAppDispatch } from '@/redux/hooks';
import { alterUser, deleteUserData, fetchUserList, fetchUserRoleOptions } from "@/redux/features/dataSlice";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import SearchForm from "./SearchForm";
import Pagination from "./Pagination";
import Modal from 'react-bootstrap/Modal';
import UserDetails from "./Details";
import { X } from "lucide-react";
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { usePermissions } from "@/hooks/usePermissions";

interface User {
  id: string;
  employeeId?: string;
  firstName?: string;
  lastName?: string;
  businessName?: string;
  name: string;
  email?: string;
  phone?: string;
  photos?: Array<{ image?: string }>;
  roles?: Array<{ role?: { name?: string } }>;
  status: 0 | 1 | 2 | 3;
  interests?: string[];
  profile: {
    gender?: string;
    bio?: string;
    verified?: boolean;
    dob: string;
    relationshipGoal?: string;
    employmentStatus?: string;
    latitude?: string;
    longitude?: string;
    photo?: string;
  };
  createdAt: Date;
}

const defaultNewUser = {
  id: "",
  firstName: "",
  lastName: "",
  businessName: "",
  email: "",
  phone: "",
  roleName: "",
  status: "1",
  password: "",
  confirmPassword: "",
  photo: null,
};

const passwordRule = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const passwordRuleMessage = "Password must be at least 8 characters and include letters, numbers, and 1 special character";

const addUserSchema = Yup.object().shape({
  id: Yup.string().optional(),
  firstName: Yup.string().trim().required("First name is required"),
  lastName: Yup.string().trim().required("Last name is required"),
  businessName: Yup.string().trim().optional(),
  email: Yup.string().trim().email("Enter a valid email").required("Email is required"),
  phone: Yup.string()
    .trim()
    .test("valid-phone-number", "Enter a valid phone number", (value) => Boolean(value && isValidPhoneNumber(value)))
    .required("Phone is required"),
  roleName: Yup.string().required("Role is required"),
  status: Yup.string().oneOf(["1", "0"]).required("Status is required"),
  password: Yup.string()
    .when("id", {
      is: (id: string) => Boolean(id),
      then: (schema) => schema
        .notRequired()
        .test("password-rule", passwordRuleMessage, (value) => !value || passwordRule.test(value)),
      otherwise: (schema) => schema
        .required("Password is required")
        .matches(passwordRule, passwordRuleMessage),
    }),
  confirmPassword: Yup.string()
    .when(["id", "password"], {
      is: (id: string, password: string) => Boolean(id) && !password,
      then: (schema) => schema.notRequired(),
      otherwise: (schema) => schema
        .required("Confirm password is required")
        .oneOf([Yup.ref("password")], "Confirm password doesn't match"),
    }),
  photo: Yup.mixed().nullable(),
});

const Users = () => {
  const dispatch = useAppDispatch();
  const { can, roleSlug } = usePermissions();
  const isClientLogin = roleSlug === "client";
  const [usersData, setUsersData] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [userRoleOptions, setUserRoleOptions] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<any>([{ 1: 'Active' }, { 0: 'InActive' }]);
  const [searchText, setSearchText] = useState("");
  const [showUserModal, setShowUserModal] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isSavingUser, setIsSavingUser] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [photoPreview, setPhotoPreview] = useState("");
  const [existingPhotoPreview, setExistingPhotoPreview] = useState("");
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<any>({
    resolver: yupResolver(addUserSchema),
    defaultValues: defaultNewUser,
  });
  const newUser = watch();
  const selectedPhoto = watch("photo");
  const shouldShowResetUser = Object.entries(newUser).some(([key, value]) => {
    if (key === "id") {
      return false;
    }

    if (key === "status") {
      return value !== "1";
    }

    return Boolean(value);
  });

  // 1. Pagination States
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRows, setTotalRows] = useState(0);

  // 2. Trigger fetch on page, limit, text or status changes
  useEffect(() => {
    loadUserList(searchText, statusFilter, roleFilter, page, limit);
  }, [dispatch, searchText, statusFilter, roleFilter, page, limit]);

  useEffect(() => {
    const loadRoleOptions = async () => {
      try {
        const response = await dispatch(fetchUserRoleOptions()).unwrap();
        setUserRoleOptions((response?.roles || []).filter((roleName: string) => roleName !== "Client"));
      } catch (error: any) {
        toast.error(error?.message || "Failed to load role options");
      }
    };

    loadRoleOptions();
  }, [dispatch]);

  useEffect(() => {
    const file = selectedPhoto?.[0];

    if (!file) {
      setPhotoPreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setPhotoPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedPhoto]);

  // Reset pagination page when searching or changing filters
  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
    setPage(1);
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRoleFilter(e.target.value);
    setPage(1);
  };

  const loadUserList = async (sText = '', status = '', roleName = '', currentPage = 1, currentLimit = 10) => {
    try {
      setSearchText(sText);
      // 3. Append pagination params to the payload API dispatch
      const params: any = {
        searchText: sText,
        status,
        roleName,
        excludeRoleName: "Client",
        page: currentPage,
        limit: currentLimit
      };

      const response = await dispatch(fetchUserList(params)).unwrap();

      // Assumes NestJS returns: { users: [...], meta: { total, totalPages } }
      // Adapt keys if your nested object differs (e.g., response?.data)
      setUsersData(response?.users || []);
      setTotalPages(response?.meta?.totalPages || 1);
      setTotalRows(response?.meta?.total || 0);
    } catch (err: any) {
      toast.error(err?.message || "Failed to load data");
    }
  };

  const resetSearch = async () => {
    setSearchText("");
    setStatusFilter("");
    setRoleFilter("");
    setPage(1);
  };

  const handleViewClick = (user: any) => {
    console.log(user);
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const handleClose = () => {
    setSelectedUser(null);
    setShowUserModal(false);
  };

  const resetNewUser = () => {
    reset(defaultNewUser);
    setEditingUser(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setPhotoPreview("");
    setExistingPhotoPreview("");
  };

  const openAddUserModal = () => {
    resetNewUser();
    setShowAddUserModal(true);
  };

  const closeAddUserModal = () => {
    resetNewUser();
    setShowAddUserModal(false);
  };

  const handleEditClick = (user: User) => {
    const roleName = getUserRole(user);

    setEditingUser(user);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setPhotoPreview("");
    setExistingPhotoPreview(getUserPhoto(user));
    reset({
      ...defaultNewUser,
      id: String(user.id),
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      businessName: user.businessName || "",
      email: user.email || "",
      phone: user.phone || "",
      roleName: roleName === "No role" ? "" : roleName,
      status: String(user.status ?? 1),
    });
    setShowAddUserModal(true);
  };

  const handleDeleteClick = async (user: User) => {
    const result = await Swal.fire({
      title: "Delete user?",
      text: `${user?.name || "This user"} will be removed from the user list.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      customClass: {
        confirmButton: "btn btn-danger px-4",
        cancelButton: "btn btn-light px-4 me-2",
        popup: "delete-user-alert",
      },
      buttonsStyling: false,
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      const response = await dispatch(deleteUserData({ id: user.id })).unwrap();
      toast.success(response?.message || "User deleted successfully");

      const nextPage = usersData.length === 1 && page > 1 ? page - 1 : page;
      setPage(nextPage);
      await loadUserList(searchText, statusFilter, roleFilter, nextPage, limit);
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete user");
    }
  };

  const handleAddUser = async (formData) => {
    const payload = new FormData();

    Object.entries(formData).forEach(([key, value]: any) => {
      if (key === "photo") {
        if (value?.[0]) {
          payload.append("photo", value[0]);
        }
        return;
      }

      if (editingUser && (key === "password" || key === "confirmPassword") && !value) {
        return;
      }

      if (value !== null && value !== undefined) {
        payload.append(key, value);
      }
    });

    try {
      setIsSavingUser(true);
      const response = await dispatch(alterUser(payload)).unwrap();
      toast.success(response?.message || "User saved successfully");
      resetNewUser();
      setShowAddUserModal(false);
      setPage(1);
      await loadUserList(searchText, statusFilter, roleFilter, 1, limit);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save user");
    } finally {
      setIsSavingUser(false);
    }
  };

  const viewUserStatus = (status: number) => {
    switch (status) {
      case 0:
        return <span className="badge bg-opacity-10 p-2 fs-12 fw-normal text-capitalize bg-danger text-danger"><div className="d-flex align-items-center gap-1 fs-11"><span className="material-symbols-outlined fs-14">cancel</span> INACTIVE</div></span>;
      case 1:
        return <span className="badge bg-opacity-10 p-2 fs-12 fw-normal text-capitalize bg-success text-success"><div className="d-flex align-items-center gap-1 fs-11"><span className="material-symbols-outlined fs-14">task_alt</span> ACTIVE</div></span>;
      case 2:
        return <span className="badge bg-opacity-10 p-2 fs-12 fw-normal text-capitalize bg-warning text-warning"><div className="d-flex align-items-center gap-1 fs-11"><span className="material-symbols-outlined fs-14">report</span> REPORTED</div></span>;
      case 3:
        return <span className="badge bg-opacity-10 p-2 fs-12 fw-normal text-capitalize bg-danger text-danger"><div className="d-flex align-items-center gap-1 fs-11"><span className="material-symbols-outlined fs-14">block</span> BANNED</div></span>;
    }
  }

  const calculateAge = (dobString: string) => {
    const birthday = new Date(dobString);
    const today = new Date();
    let age = today.getFullYear() - birthday.getFullYear();
    const monthDiff = today.getMonth() - birthday.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthday.getDate())) {
      age--;
    }
    return age;
  }

  const requiredLabel = (label: string) => (
    <>
      {label} <span className="required-mark">*</span>
    </>
  );

  const getUserPhoto = (user: User) => {
    const image = user?.photos?.[0]?.image || user?.profile?.photo;

    if (!image) {
      return '/manage/images/user-6.jpg';
    }

    if (image.startsWith('/uploads')) {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      const apiOrigin = apiUrl ? new URL(apiUrl).origin : '';
      return `${apiOrigin}${image}`;
    }

    return image;
  };
  const getUserRole = (user: User) => user?.roles?.[0]?.role?.name || 'No role';

  return (
    <>
      <div className="client-projects-header mb-4">
        <div>
          <h4>Manage Users</h4>
          <p>Manage all Promise4u users, view profiles, and moderate content</p>
        </div>
        {can("add", "users") ? (
          <div className="client-projects-actions">
            <Button
              type="button"
              className="btn btn-primary btn-orange fw-medium px-3"
              onClick={openAddUserModal}
            >
              <span className="material-symbols-outlined align-middle me-1">person_add</span>
              Add User
            </Button>
          </div>
        ) : null}
      </div>
      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body className="p-4">
          <div className="d-flex align-items-center justify-content-between gap-3 mb-3 mb-lg-4 filter-section flex-wrap">
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <SearchForm searchText={searchText} setSearchText={(text) => { setSearchText(text); setPage(1); }} />
              <div>
                <Form.Select
                  value={roleFilter}
                  onChange={handleRoleChange}
                >
                  <option value="">All Roles</option>
                  {userRoleOptions.map((roleName) => (
                    <option key={roleName} value={roleName}>
                      {roleName}
                    </option>
                  ))}
                </Form.Select>
              </div>
              <div>
                <Form.Select
                  value={statusFilter}
                  onChange={handleStatusChange}
                >
                  <option value="">All Statuses</option>
                  {statuses.map((statusObj: any) => {
                    const [[key, value]]: any = Object.entries(statusObj);
                    return (
                      <option key={key} value={key}>
                        {value}
                      </option>
                    );
                  })}
                </Form.Select>
              </div>
              {(searchText || statusFilter || roleFilter) ?
                <Button
                  type="button"
                  className="btn btn-primary btn-orange fw-medium px-2 reset-btn"
                  onClick={() => resetSearch()}
                >
                  <span className="material-symbols-outlined align-middle">autorenew</span> Refresh
                </Button>
                : ''}
            </div>
            {/* <Button
              type="button"
              className="btn btn-primary btn-orange fw-medium px-3"
              onClick={openAddUserModal}
            >
              <span className="material-symbols-outlined align-middle me-1">person_add</span>
              Add User
            </Button> */}
          </div>

          <div className="default-table-area">
            <div className="table-responsive">
              <Table className="align-middle users-table">
                <thead>
                  <tr>
                    <th scope="col">USER</th>
                    <th scope="col">ALIAS NAME</th>
                    <th scope="col">ROLE</th>
                    <th scope="col">EMAIL</th>
                    <th scope="col">STAT</th>
                    <th scope="col">STATUS</th>
                    <th scope="col" className="cms-actions-heading">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {usersData.length ? usersData.map((user: User, i) => (
                    <tr key={user?.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <Image
                            src={getUserPhoto(user)}
                            className="wh-40 rounded-circle"
                            alt="user"
                            width={40}
                            height={40}
                            unoptimized
                          />
                          <div>
                            <h6 className="mb-0 fs-14 fw-medium ms-2">{user?.name}</h6>
                            {!isClientLogin ? <div className="sub-text ms-2">{user?.employeeId?.toUpperCase()}</div> : null}
                            {/* <div className="sub-text ms-2">{user?.profile?.dob ? calculateAge(user?.profile?.dob) : ''}</div> */}
                          </div>
                        </div>
                      </td>
                      <td>{user?.businessName || "N/A"}</td>
                      <td>
                        <span className="badge bg-opacity-10 p-2 fs-12 fw-normal text-capitalize bg-primary text-primary">
                          {getUserRole(user)}
                        </span>
                      </td>
                      <td>
                        <div>{user?.email}</div>
                        {(user?.profile?.latitude && user?.profile?.longitude) ?
                          <div className="sub-text"><span className="material-symbols-outlined align-middle">location_on</span>{user?.profile?.latitude}, {user?.profile?.longitude}</div>
                          : ''}
                      </td>
                      <td>{user?.createdAt ? `Joined ${new Date(user?.createdAt).toLocaleDateString('en-CA')}` : ""}</td>
                      <td>{viewUserStatus(user?.status)}</td>
                      <td>
                        <RowActions label={user.name || user.email}>
                            <Dropdown.Item href="#" onClick={() => handleViewClick(user)}>
                              <div className="d-flex align-items-center gap-1 fw-semibold">
                                <span className="material-symbols-outlined fs-16">visibility</span>
                                <span className="fs-12">VIEW</span>
                              </div>
                            </Dropdown.Item>
                            {can("edit", "users") ? (
                              <Dropdown.Item href="#" onClick={() => handleEditClick(user)}>
                                <div className="d-flex align-items-center gap-1 fw-semibold">
                                  <span className="material-symbols-outlined fs-16">edit</span>
                                  <span className="fs-12">EDIT</span>
                                </div>
                              </Dropdown.Item>
                            ) : null}
                            {can("delete", "users") ? (
                              <Dropdown.Item href="#" onClick={() => handleDeleteClick(user)}>
                                <div className="d-flex align-items-center gap-1 fw-semibold">
                                  <span className="material-symbols-outlined fs-16 text-danger">delete</span>
                                  <span className="fs-12 text-danger">DELETE</span>
                                </div>
                              </Dropdown.Item>
                            ) : null}
                          </RowActions>
                      </td>
                    </tr>
                  ))
                    :
                    <tr>
                      <td colSpan={7} className="text-center py-4">No users found</td>
                    </tr>
                  }
                </tbody>
              </Table>
            </div>

            {/* 5. Production ready Pagination UI Layout */}
            {usersData.length > 0 && (
              <Pagination
                totalPages={totalPages}
                totalRows={totalRows}
                limit={limit}
                setLimit={setLimit}
                page={page}
                setPage={setPage}
              ></Pagination>
            )}
          </div>
        </Card.Body>
      </Card>
      <Modal className="userProfileModal" show={showUserModal} size="xl" onHide={handleClose}>
        <span role="button" className="close-modal-button" onClick={handleClose}>
          <X />
        </span>
        <Modal.Body className="p-0 userProfileBody">
          {selectedUser && (
            <UserDetails user={selectedUser} />
          )}
        </Modal.Body>
      </Modal>
      <Modal
        show={showAddUserModal}
        onHide={closeAddUserModal}
        size="lg"
        centered
        className="addUserModal"
      >
        <Form onSubmit={handleSubmit(handleAddUser)}>
          <Modal.Header closeButton className="border-0 pb-0">
            <div className="add-user-title-wrap">
              <div className="add-user-icon">
                <span className="material-symbols-outlined">person_add</span>
              </div>
              <div>
                <Modal.Title className="fs-22 fw-semibold">{editingUser ? "Edit User" : "Add User"}</Modal.Title>
                <p className="text-secondary fs-14 mb-0">
                  {editingUser ? "Update user information and access level." : "Create a user account and assign the right access level."}
                </p>
              </div>
            </div>
          </Modal.Header>
          <Modal.Body className="pt-4">
            <Row className="g-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>{requiredLabel("First Name")}</Form.Label>
                  <Form.Control
                    {...register("firstName")}
                    placeholder="First name"
                    isInvalid={Boolean(errors.firstName)}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.firstName?.message?.toString()}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>{requiredLabel("Last Name")}</Form.Label>
                  <Form.Control
                    {...register("lastName")}
                    placeholder="Last name"
                    isInvalid={Boolean(errors.lastName)}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.lastName?.message?.toString()}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>{requiredLabel("Email")}</Form.Label>
                  <Form.Control
                    type="email"
                    {...register("email")}
                    placeholder="name@example.com"
                    isInvalid={Boolean(errors.email)}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.email?.message?.toString()}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Alias Name</Form.Label>
                  <Form.Control
                    {...register("businessName")}
                    placeholder="Alias name"
                    isInvalid={Boolean(errors.businessName)}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.businessName?.message?.toString()}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>{requiredLabel("Phone")}</Form.Label>
                  <Controller
                    name="phone"
                    control={control}
                    render={({ field }) => (
                      <PhoneInput
                        international
                        defaultCountry="IN"
                        className={`phone-number-input ${errors.phone ? "is-invalid" : ""}`}
                        value={field.value || ""}
                        onChange={(value) => field.onChange(value || "")}
                        placeholder="Enter phone number"
                      />
                    )}
                  />
                  <Form.Control.Feedback type="invalid" className={errors.phone ? "d-block" : ""}>
                    {errors.phone?.message?.toString()}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>{requiredLabel("Role")}</Form.Label>
                  <Form.Select {...register("roleName")} isInvalid={Boolean(errors.roleName)}>
                    <option value="">Select role</option>
                    {userRoleOptions.map((roleName) => (
                      <option key={roleName} value={roleName}>
                        {roleName}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.roleName?.message?.toString()}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>{editingUser ? "Password" : requiredLabel("Password")}</Form.Label>
                  <InputGroup className="password-field">
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      {...register("password")}
                      placeholder={editingUser ? "Leave blank to keep current password" : "Password"}
                      isInvalid={Boolean(errors.password)}
                    />
                    <Button
                      type="button"
                      variant="light"
                      className="password-visibility-toggle"
                      onClick={() => setShowPassword((current) => !current)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      <span className="material-symbols-outlined">
                        {showPassword ? "visibility" : "visibility_off"}
                      </span>
                    </Button>
                  </InputGroup>
                  <Form.Text className="password-rule-note">
                    <span className="material-symbols-outlined">info</span>
                    {editingUser ? "Leave blank to keep current password, or use at least 8 characters with letters, numbers, and atleast one special character." : "Use at least 8 characters with letters, numbers, and atleast one special character."}
                  </Form.Text>
                  <Form.Control.Feedback type="invalid" className={errors.password ? "d-block" : ""}>
                    {errors.password?.message?.toString()}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>{editingUser ? "Confirm Password" : requiredLabel("Confirm Password")}</Form.Label>
                  <InputGroup className="password-field">
                    <Form.Control
                      type={showConfirmPassword ? "text" : "password"}
                      {...register("confirmPassword")}
                      placeholder={editingUser ? "Confirm new password" : "Confirm password"}
                      isInvalid={Boolean(errors.confirmPassword)}
                    />
                    <Button
                      type="button"
                      variant="light"
                      className="password-visibility-toggle"
                      onClick={() => setShowConfirmPassword((current) => !current)}
                      aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    >
                      <span className="material-symbols-outlined">
                        {showConfirmPassword ? "visibility" : "visibility_off"}
                      </span>
                    </Button>
                  </InputGroup>
                  <Form.Control.Feedback type="invalid" className={errors.confirmPassword ? "d-block" : ""}>
                    {errors.confirmPassword?.message?.toString()}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col xs={6}>
                <Form.Group>
                  <Form.Label>User Image</Form.Label>
                  <div className="user-image-upload">
                    <Form.Control
                      type="file"
                      accept="image/*"
                      {...register("photo")}
                    />
                    {photoPreview || existingPhotoPreview ? (
                      <div className="user-image-preview">
                        <Image
                          src={photoPreview || existingPhotoPreview}
                          alt="User preview"
                          width={72}
                          height={72}
                          unoptimized
                        />
                        <div>
                          <span className="preview-title">{photoPreview ? "Image selected" : "Current image"}</span>
                          <span className="preview-subtitle">
                            {photoPreview ? "This image will be used as the user's profile photo." : "Browse a new image to replace this profile photo."}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <Form.Text className="text-secondary fs-12">
                        Upload a profile image for this user.
                      </Form.Text>
                    )}
                  </div>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>{requiredLabel("Status")}</Form.Label>
                  <Form.Select {...register("status")} isInvalid={Boolean(errors.status)}>
                    <option value="1">Active</option>
                    <option value="0">InActive</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.status?.message?.toString()}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0">
            {shouldShowResetUser ? (
              <Button type="button" variant="light" onClick={resetNewUser} disabled={isSavingUser}>
                Reset
              </Button>
            ) : null}
            <Button type="submit" className="btn-orange" disabled={isSavingUser}>
              {isSavingUser ? (
                <>
                  <Spinner as="span" animation="border" size="sm" className="me-2" />
                  Saving...
                </>
              ) : (
                editingUser ? "Update User" : "Create User"
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
};

export default Users;

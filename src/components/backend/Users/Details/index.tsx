"use client";

import {
  BadgeCheck,
  Briefcase,
  CalendarDays,
  CircleUserRound,
  Clock3,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { usePermissions } from "@/hooks/usePermissions";

const DATE_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "short",
  day: "2-digit",
};

const getFileUrl = (image?: string) => {
  if (!image) {
    return "/manage/images/user-6.jpg";
  }

  if (image.startsWith("/uploads")) {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    const apiOrigin = apiUrl ? new URL(apiUrl).origin : "";
    return `${apiOrigin}${image}`;
  }

  return image;
};

const formatDate = (date?: string | Date | null) => {
  if (!date) {
    return "N/A";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleDateString("en-US", DATE_FORMAT_OPTIONS);
};

const formatDateTime = (date?: string | Date | null) => {
  if (!date) {
    return "N/A";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleString("en-US", {
    ...DATE_FORMAT_OPTIONS,
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatValue = (value?: string | number | boolean | null) => {
  if (value === true) {
    return "Yes";
  }

  if (value === false) {
    return "No";
  }

  return value || "N/A";
};

const calculateAge = (dobString?: string | Date | null) => {
  if (!dobString) {
    return "N/A";
  }

  const birthday = new Date(dobString);

  if (Number.isNaN(birthday.getTime())) {
    return "N/A";
  }

  const today = new Date();
  let age = today.getFullYear() - birthday.getFullYear();
  const monthDiff = today.getMonth() - birthday.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthday.getDate())) {
    age--;
  }

  return `${age} years`;
};

const getStatus = (status?: number) => {
  switch (status) {
    case 0:
      return { label: "Inactive", className: "danger" };
    case 1:
      return { label: "Active", className: "success" };
    case 2:
      return { label: "Reported", className: "warning" };
    case 3:
      return { label: "Banned", className: "danger" };
    default:
      return { label: "N/A", className: "secondary" };
  }
};

const getRole = (user: any) => user?.roles?.[0]?.role?.name || "No role";

const DetailItem = ({ label, value, icon }: { label: string; value: any; icon?: ReactNode }) => (
  <div className="user-detail-item">
    <div className="user-detail-label">
      {icon}
      <span>{label}</span>
    </div>
    <div className="user-detail-value">{formatValue(value)}</div>
  </div>
);

const UserDetails = ({ user }: { user: any }) => {
  const { roleSlug } = usePermissions();
  const isClientLogin = roleSlug === "client";
  const status = getStatus(user?.status);
  const userImage = getFileUrl(user?.photos?.[0]?.image || user?.profile?.photo);
  const fullName = user?.name || `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "N/A";

  return (
    <div className="user-details-view">
      <div className="user-details-hero">
        <div className="user-details-avatar-wrap">
          <Image
            src={userImage}
            alt={fullName}
            width={112}
            height={112}
            className="user-details-avatar"
            unoptimized
          />
        </div>
        <div className="user-details-hero-content">
          <div className="d-flex align-items-center flex-wrap gap-2 mb-2">
            <h3 className="user-details-name mb-0">{fullName}</h3>
            <span className={`info-status ${status.className}`}>{status.label}</span>
          </div>
          <div className="user-details-subtitle">
            <span>{getRole(user)}</span>
            {!isClientLogin ? <span className="text-uppercase">Employee ID: {formatValue(user?.employeeId)}</span> : null}
          </div>
          <div className="user-details-contact-row">
            <a href={`mailto:${user?.email || ""}`}>
              <Mail size={16} />
              {formatValue(user?.email)}
            </a>
            <a href={user?.phone ? `tel:${user.phone}` : undefined}>
              <Phone size={16} />
              {formatValue(user?.phone)}
            </a>
          </div>
        </div>
      </div>

      {user?.profile?.bio ? (
        <section className="user-detail-section">
          <h5>About</h5>
          <p className="user-details-bio">{user.profile.bio}</p>
        </section>
      ) : null}

      <section className="user-detail-section">
        <h5>Account Details</h5>
        <div className="user-detail-grid">
          {/* <DetailItem label="User ID" value={user?.id?.toString()} icon={<CircleUserRound size={16} />} /> */}
          {!isClientLogin ? <DetailItem label="Employee ID" value={user?.employeeId?.toUpperCase()} icon={<BadgeCheck size={16} />} /> : null}
          <DetailItem label="Name" value={`${user?.firstName} ${user?.lastName}`} icon={<UserRound size={16} />} />
          <DetailItem label="Alias Name" value={user?.businessName} icon={<Briefcase size={16} />} />
          <DetailItem label="Role" value={getRole(user)} icon={<ShieldCheck size={16} />} />
          <DetailItem label="Joined" value={formatDate(user?.createdAt)} icon={<CalendarDays size={16} />} />
          {/* <DetailItem label="Updated" value={formatDateTime(user?.updatedAt)} icon={<Clock3 size={16} />} />
          <DetailItem label="Last Login" value={formatDateTime(user?.lastLoginAt)} icon={<Clock3 size={16} />} />
          <DetailItem label="Email Verified" value={user?.isEmailVerified} icon={<BadgeCheck size={16} />} />
          <DetailItem label="Mobile Verified" value={user?.isMobileVerified} icon={<BadgeCheck size={16} />} />
          <DetailItem label="Setup Complete" value={user?.setupComplete} icon={<ShieldCheck size={16} />} /> */}
        </div>
      </section>

      {/* <section className="user-detail-section">
        <h5>Profile Details</h5>
        <div className="user-detail-grid">
          <DetailItem label="Gender" value={user?.profile?.gender} icon={<UserRound size={16} />} />
          <DetailItem label="Date of Birth" value={formatDate(user?.profile?.dob)} icon={<CalendarDays size={16} />} />
          <DetailItem label="Age" value={calculateAge(user?.profile?.dob)} icon={<CalendarDays size={16} />} />
          <DetailItem label="Occupation" value={user?.profile?.occupation} icon={<Briefcase size={16} />} />
          <DetailItem label="Education" value={user?.profile?.education} icon={<GraduationCap size={16} />} />
          <DetailItem label="Height" value={user?.profile?.height} />
          <DetailItem label="Religion" value={user?.profile?.religion} />
          <DetailItem label="Politics" value={user?.profile?.politics} />
          <DetailItem label="Notifications" value={user?.profile?.notificationEnabled} />
        </div>
      </section>

      <section className="user-detail-section">
        <h5>Location</h5>
        <div className="user-detail-grid">
          <DetailItem label="Location" value={user?.profile?.location} icon={<MapPin size={16} />} />
          <DetailItem label="Latitude" value={user?.profile?.latitude} icon={<MapPin size={16} />} />
          <DetailItem label="Longitude" value={user?.profile?.longitude} icon={<MapPin size={16} />} />
          <DetailItem label="Location Verified" value={user?.profile?.isLocationVerified} icon={<BadgeCheck size={16} />} />
        </div>
      </section> */}
    </div>
  );
};

export default UserDetails;

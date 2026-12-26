"use client";

import { useEffect, useState } from "react";
import { Dropdown } from "react-bootstrap";
import Image from "next/image"; 
import Link from "@/navigation/Link";
import { signOut } from "next-auth/react";
import { useSelector } from 'react-redux';
import { fetchProfile } from "@/redux/features/dataSlice";
import { useAppDispatch } from "@/redux/hooks";
// import { jwtDecode } from 'jwt-decode';

const getFileUrl = (filePath?: string) => {
  if (!filePath) return "/manage/images/administrator.jpg";
  if (filePath.startsWith("/uploads")) {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    const apiOrigin = apiUrl ? new URL(apiUrl).origin : "";
    return `${apiOrigin}${filePath}`;
  }
  return filePath;
};

const Profile = () => {
  const dispatch = useAppDispatch();
  const sessionVal = useSelector((state:any) => state.auth?.session);
  const [profileImage, setProfileImage] = useState("/manage/images/administrator.jpg");
  // const userInfo:any = sessionVal?.accessToken ? jwtDecode(sessionVal?.accessToken) : {};
  // console.log('userInfo', sessionVal);

  useEffect(() => {
    const loadProfileImage = async () => {
      if (!sessionVal?.accessToken) return;

      try {
        const response = await dispatch(fetchProfile()).unwrap();
        const user = response?.user;
        setProfileImage(getFileUrl(user?.photos?.[0]?.image || user?.profile?.photo));
      } catch {
        setProfileImage("/manage/images/administrator.jpg");
      }
    };

    loadProfileImage();
  }, [dispatch, sessionVal?.accessToken]);

  return (
    <>
      <Dropdown className="admin-profile">
        <Dropdown.Toggle className="d-xxl-flex align-items-center bg-transparent border-0 text-start p-0 cursor">
          <div className="flex-shrink-0">
            <Image
              className="rounded-circle wh-40 administrator"
              src={profileImage}
              alt="admin"
              width={40}
              height={40}
              unoptimized
            />
          </div>

          <div className="flex-grow-1 ms-2">
            <div className="d-flex align-items-center justify-content-between">
              <div className="d-none d-xxl-block">
                <div className="d-flex align-content-center">
                  <h3>{sessionVal?.user?.name}</h3>
                </div>
              </div>
            </div>
          </div>
        </Dropdown.Toggle>

        <Dropdown.Menu className="border-0 bg-white dropdown-menu-end">
          <div className="d-flex align-items-center info">
            <div className="flex-shrink-0">
              <Image
                className="rounded-circle wh-30 administrator"
                src={profileImage}
                alt="admin"
                width={30}
                height={30}
                unoptimized
              />
            </div>
            <div className="flex-grow-1 ms-2">
              <h3 className="fw-medium">{sessionVal?.user?.name}</h3>
              {/* <span className="fs-12">Admin</span> */}
            </div>
          </div>

          {/* <ul className="admin-link ps-0 mb-0 list-unstyled">

            <li>
              <a
                className="dropdown-item d-flex align-items-center text-body"
                href="/ecommerce/orders/"
              >
                <i className="material-symbols-outlined">shopping_cart</i>
                <span className="ms-2">Orders</span>
              </a>
            </li>

            <li>
              <a
                className="dropdown-item d-flex align-items-center text-body"
                href="/ecommerce/wishlists/"
              >
                <i className="material-symbols-outlined">
                  format_list_bulleted
                </i>
                <span className="ms-2">Wishlists</span>
              </a>
            </li>

          </ul> */}

          <ul className="admin-link ps-0 mb-0 list-unstyled">
            <li>
              <Link
                className="dropdown-item d-flex align-items-center text-body"
                href="/my-profile"
              >
                <i className="material-symbols-outlined">account_circle</i>
                <span className="ms-2">My Profile</span>
              </Link>
            </li>

            <li>
              <a
                className="dropdown-item d-flex align-items-center text-body"
                href="#"
                onClick={() => signOut({ callbackUrl: "/manage/sign-in" })}
              >
                <i className="material-symbols-outlined">logout</i>
                <span className="ms-2">Logout</span>
              </a>
            </li>
          </ul>
        </Dropdown.Menu>
      </Dropdown>
    </>
  );
};

export default Profile;

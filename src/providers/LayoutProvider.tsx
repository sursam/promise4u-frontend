"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "@/navigation";
import LeftSidebar from "@/components/backend/Layout/LeftSidebar";
import TopNavbar from "@/components/backend/Layout/TopNavbar";
import Footer from "@/components/backend/Layout/Footer";
// import { SessionProvider } from 'next-auth/react';
import { ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import { useSession } from "next-auth/react";
import { useMetadata } from '@/context/MetadataContext';
import { useAppDispatch } from '@/redux/hooks';
import {
  getMenuDetails
} from "@/redux/features/dataSlice";

const LayoutProvider = ({ children }) => {
  const [active, setActive] = useState(false);
  const contentScrollRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { setMetadata } = useMetadata();
  const dispatch = useAppDispatch();
  const { data: session } = useSession();
  // console.log('Session Value => ', session);
  const toggleActive = () => {
    setActive(!active);
  };

  // Routes where sidebar, navbar, footer should NOT appear
  const excludedRoutes = [
    "/sign-in",
    "/sign-up",
    "/forgot-password",
    "/reset-password",
    "/lock-screen",
    "/confirm-email",
    "/logout",
    "/",
    "/front-pages/features",
    "/front-pages/team",
    "/front-pages/faq",
    "/front-pages/contact"
  ];

const showLayout = !excludedRoutes.includes(pathname);

  useEffect(() => {
    const panel = contentScrollRef.current;
    if (!panel) return;
    const alignEdges = () => panel.parentElement?.style.setProperty(
      '--admin-scrollbar-width', `${panel.offsetWidth - panel.clientWidth}px`
    );
    const observer = new ResizeObserver(alignEdges);
    observer.observe(panel);
    alignEdges();
    return () => observer.disconnect();
  }, [pathname, showLayout]);

  useEffect(() => {
    if(session){
      getMenuData();
    }    
  }, []);

  const getMenuData = async () => {
    try {
      const link = `${pathname}/`;
      const params:any = {link};
      const menuData = await dispatch(getMenuDetails(params)).unwrap();
      if(menuData.data){
        setMetadata({
          title: menuData.data.name,
          description: menuData.data.name,
        });
      }
      // console.log('menuData', menuData);
    } catch (err) {
      console.error(err?.message || "Failed to load data");
    }
  };

  return (
    <>    
      <div className={`main-wrapper-content ${showLayout ? "admin-workspace" : ""} ${active ? "active" : ""}`}>  
        <ToastContainer position="top-right" autoClose={3000} />
        {showLayout && <LeftSidebar toggleActive={toggleActive} />}

        <div className="main-content d-flex flex-column">
          {showLayout && <TopNavbar toggleActive={toggleActive} />}
          {showLayout ? (
            <div className="admin-content-scroll" key={pathname} ref={contentScrollRef}>
              {children}
            </div>
          ) : children}
          {showLayout && <Footer />}
        </div>
      </div>

    </>
  );
};

export default LayoutProvider;

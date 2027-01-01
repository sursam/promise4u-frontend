"use client";

import { useEffect, useState } from "react";
import { usePathname } from "@/navigation";
import Link from "@/navigation/Link";
import Image from "next/image";
// import { signOut } from "next-auth/react";
// import { can } from "../../utils/helper";
// import { jwtDecode } from 'jwt-decode';
import { useAppDispatch } from '@/redux/hooks';
import {
  fetchMenus
} from "@/redux/features/dataSlice";

import { groupModuleMenus, type SidebarMenu } from './sidebar-menus';

const LeftSidebar = ({ toggleActive }) => {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const [menus, setMenus] = useState<SidebarMenu[]>([]);
  const [openMenuKeys, setOpenMenuKeys] = useState<string[]>([]);

  // const userInfo:any = accessToken ? jwtDecode(accessToken) : null;
  const loadMenus = async () => {
    try {
      const menuData = await dispatch(fetchMenus()).unwrap();
      setMenus(groupModuleMenus(menuData?.data?.menus ?? []));
    } catch (err) {
      console.log(err);
      // console.error(err?.message || "Failed to load data");
    }
  };
  // const can = (accessPermissions) => {
  //   // console.log('userInfo', userInfo)
  //   const permissions = userInfo ? userInfo.permissions : [];  
  //   return (userInfo?.roleSlug == "super-admin" || (permissions.length && permissions.filter(x => accessPermissions.includes(x)).length));
  // }
  const getMenuHref = (link?: string) => {
    if (!link) {
      return "#";
    }

    if (link.startsWith("/") || link.startsWith("#") || link.startsWith("http")) {
      return link;
    }

    return `/${link}`;
  };

  const isMenuActive = (link?: string) => {
    const href = getMenuHref(link).replace(/\/+$/, '');
    const currentPath = pathname.replace(/\/+$/, '');
    if (href === '/settings/role/list') {
      return currentPath === '/settings/role' || currentPath.startsWith('/settings/role/');
    }
    return href !== "#" && currentPath === href;
  };

  const hasActiveChild = (menu: SidebarMenu): boolean => Boolean(
    menu.menus?.some((child) => isMenuActive(child.link) || hasActiveChild(child))
  );

  const sectionIcons: Record<string, string> = {
    "cms": "web",
    "modules": "apps",
    "location-management": "location_on",
    "service-management": "home_repair_service",
    "testimonial-management": "format_quote",
    "custom-field-management": "dynamic_form",
    "contact": "contact_mail",
    "communication": "forum",
  };
  const getMenuIcon = (menu) => sectionIcons[menu?.slug] || sectionIcons[String(menu?.name || "").toLowerCase().replace(/\s+/g, "-")] || menu?.icon || "dashboard";

  useEffect(() => {
    const activeKeys: string[] = [];
    const collectAncestors = (items: SidebarMenu[]) => items.forEach((menu) => {
      if (isMenuActive(menu.link) || hasActiveChild(menu)) activeKeys.push(String(menu.id));
      if (menu.menus) collectAncestors(menu.menus);
    });
    collectAncestors(menus);
    setOpenMenuKeys(activeKeys);
  }, [menus, pathname]);

  const toggleMenu = (key: string) => {
    const findPath = (items: SidebarMenu[], ancestors: string[] = []): string[] | undefined => {
      for (const menu of items) {
        const path = [...ancestors, String(menu.id)];
        if (String(menu.id) === key) return path;
        const childPath = menu.menus && findPath(menu.menus, path);
        if (childPath) return childPath;
      }
    };
    const path = findPath(menus);
    if (!path) return;
    setOpenMenuKeys((current) => current.includes(key) ? path.slice(0, -1) : path);
  };

  const populateMenus = (items: SidebarMenu[], depth = 0) => items
    .filter((menu) => menu.isActive !== false && !menu.link?.includes('settings/frontend-menus'))
    .map((menu) => {
      const key = String(menu.id);
      const children = menu.menus?.filter((child) => child.isActive !== false && !child.link?.includes('settings/frontend-menus')) ?? [];
      const expanded = openMenuKeys.includes(key);
      const active = isMenuActive(menu.link);
      const content = <>
        <i className="material-symbols-outlined tree-icon" aria-hidden="true">
          {depth === 0 ? getMenuIcon(menu) : children.length ? getMenuIcon(menu) : 'circle'}
        </i>
        <span className="title">{menu.name}</span>
      </>;
      return (
        <li key={key} className={`tree-item ${children.length ? 'tree-group' : 'tree-leaf'}`}>
          <div className={`tree-row ${active ? 'is-active' : ''} ${hasActiveChild(menu) ? 'is-active-ancestor' : ''}`}>
            {!children.length && getMenuHref(menu.link) !== '#' ? (
              <Link href={getMenuHref(menu.link)} className="tree-label" title={menu.name}
                aria-current={active ? 'page' : undefined}>{content}</Link>
            ) : (
              <button type="button" className="tree-label" onClick={() => toggleMenu(key)}
                aria-expanded={children.length ? expanded : undefined}
                aria-controls={children.length ? `sidebar-branch-${key}` : undefined}>{content}</button>
            )}
            {children.length > 0 && (
              <button type="button" className="tree-toggle" onClick={() => toggleMenu(key)}
                aria-label={`${expanded ? 'Collapse' : 'Expand'} ${menu.name}`}
                aria-expanded={expanded} aria-controls={`sidebar-branch-${key}`}>
                <i className="material-symbols-outlined" aria-hidden="true">chevron_right</i>
              </button>
            )}
          </div>
          {children.length > 0 && (
            <ul id={`sidebar-branch-${key}`} className="tree-children" hidden={!expanded}>
              {populateMenus(children, depth + 1)}
            </ul>
          )}
        </li>
      );
    });
  useEffect(() => {
    loadMenus();
    const refreshMenus = () => { void loadMenus(); };
    window.addEventListener('menus-updated', refreshMenus);
    return () => window.removeEventListener('menus-updated', refreshMenus);
  }, []);

  return (
    <>
      <div className="left-sidebar-menu sidebar-area">
        <div className="logo position-relative">
          <Link
            href="/manage/dashboard"
            className="d-block text-decoration-none position-relative"
          >
            <Image src="/branding/promise4u-transparent.png" className="sidebar-brand-logo"
              alt="Promise4u Care Services Pvt Ltd" width={224} height={83} priority />

          </Link>
          <button
            className="sidebar-burger-menu bg-transparent p-0 border-0 opacity-0 z-n1 position-absolute top-50 end-0 translate-middle-y"
            onClick={toggleActive}
          >
            <i className="material-symbols-outlined fs-24">close</i>
          </button>
        </div>
        <div className="sidebar-inner">
          <div className="sidebar-menu">
            <nav aria-label="Admin navigation">
              <ul className="navigation-tree">{populateMenus(menus)}</ul>
            </nav>
            <aside className="admin-sidebar-info" aria-label="Website management tips">
              <i className="material-symbols-outlined" aria-hidden="true">tips_and_updates</i>
              <h2>Keep your website current</h2>
              <p>Update services, care areas and FAQs from the menu above.</p>
              <p>Check your changes on the public website after saving.</p>
              <a href="/" target="_blank" rel="noopener noreferrer">View website <i className="material-symbols-outlined" aria-hidden="true">language</i><span className="visually-hidden"> in a new tab</span></a>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
};

export default LeftSidebar;

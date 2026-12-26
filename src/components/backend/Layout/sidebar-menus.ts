export type SidebarMenu = {
  id: string | number;
  name: string;
  slug?: string;
  link?: string;
  icon?: string;
  isActive?: boolean;
  menus?: SidebarMenu[];
};

const menuKey = (menu: SidebarMenu) => menu.slug || menu.name.toLowerCase().replace(/\s+/g, "-");

const moduleMenuKeys = new Set([
  "location-management",
  "service-management",
  "testimonial-management",
  "custom-field-management",
  "contact",
  "trusted-partners",
  "faq-management",
]);

const flattenModuleMenu = (menu: SidebarMenu, name: string): SidebarMenu => {
  const child = menu.menus?.find((item) => item.isActive !== false);
  return child
    ? { ...child, name, icon: menu.icon || child.icon, menus: child.menus || [] }
    : { ...menu, name, menus: [] };
};

export const groupModuleMenus = (items: SidebarMenu[]): SidebarMenu[] => {
  const modulesIndex = items.findIndex((menu) => menuKey(menu) === "modules");
  const moduleIndexes = items
    .map((menu, index) => moduleMenuKeys.has(menuKey(menu)) ? index : -1)
    .filter((index) => index >= 0);

  if (!moduleIndexes.length) return items;

  const byKey = new Map(items.map((menu) => [menuKey(menu), menu]));
  const customFields = byKey.get("custom-field-management");
  const contact = byKey.get("contact");
  const existingModules = modulesIndex >= 0 ? items[modulesIndex] : undefined;
  const children: SidebarMenu[] = [];

  const locations = byKey.get("location-management");
  if (locations) children.push(flattenModuleMenu(locations, "Care Areas"));
  const services = byKey.get("service-management");
  if (services) children.push(flattenModuleMenu(services, "Services"));
  const testimonials = byKey.get("testimonial-management");
  if (testimonials) children.push(flattenModuleMenu(testimonials, "Testimonials"));
  const partners = byKey.get("trusted-partners");
  if (partners) children.push(flattenModuleMenu(partners, "Trusted Partners"));
  const faqs = byKey.get("faq-management");
  if (faqs) children.push(flattenModuleMenu(faqs, "FAQ Management"));
  if (customFields) children.push({
    ...customFields,
    name: "Custom Field Management",
    link: "#",
    menus: (customFields.menus || []).map((child) => ({
      ...child,
      name: menuKey(child) === "custom-field-groups" ? "Custom Field Group" :
        menuKey(child) === "custom-fields" ? "Custom Field" : child.name,
    })),
  });
  if (contact) children.push({ ...contact, name: "Contact", link: "#", menus: contact.menus || [] });

  const mergedChildren = new Map<string, SidebarMenu>();
  for (const child of [...(existingModules?.menus || []), ...children]) {
    const key = menuKey(child);
    const existing = mergedChildren.get(key);
    mergedChildren.set(key, existing ? {
      ...existing,
      ...child,
      menus: [...new Map([...(existing.menus || []), ...(child.menus || [])].map((item) => [menuKey(item), item])).values()],
    } : child);
  }
  const modulesMenu: SidebarMenu = {
    ...(existingModules || {}),
    id: existingModules?.id || "grouped-modules",
    name: "Modules",
    slug: existingModules?.slug || "modules",
    link: "#",
    icon: "apps",
    isActive: true,
    menus: [...mergedChildren.values()],
  };
  const insertionIndex = modulesIndex >= 0 ? modulesIndex : Math.min(...moduleIndexes);
  const grouped: SidebarMenu[] = [];

  items.forEach((menu, index) => {
    if (index === insertionIndex) grouped.push(modulesMenu);
    if (index === modulesIndex || moduleMenuKeys.has(menuKey(menu))) return;
    grouped.push(menu);
  });

  return grouped;
};


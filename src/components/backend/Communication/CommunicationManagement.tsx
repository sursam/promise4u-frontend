"use client";

import { useState } from "react";
import { Nav } from "react-bootstrap";
import CommunicationList from "./CommunicationList";
import ServiceEnquiryList from "./ServiceEnquiryList";

export default function CommunicationManagement() {
  const [view, setView] = useState<"contact" | "services">("contact");
  return <>
    <div className="client-projects-header roles-page-header mb-4"><div><span className="client-projects-eyebrow">Contact / Communication</span><h4>Communication</h4><p>Manage general contact messages and service-specific enquiries separately.</p></div></div>
    <Nav variant="tabs" activeKey={view} className="rjh-communication-tabs mb-4" onSelect={(key) => { if (key === "contact" || key === "services") setView(key); }}>
      <Nav.Item><Nav.Link eventKey="contact">Contact Messages</Nav.Link></Nav.Item>
      <Nav.Item><Nav.Link eventKey="services">Service Enquiries</Nav.Link></Nav.Item>
    </Nav>
    {view === "contact" ? <CommunicationList showHeader={false} /> : <ServiceEnquiryList />}
  </>;
}

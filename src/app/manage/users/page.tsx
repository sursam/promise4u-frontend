"use client";

import Users from '@/components/backend/Users';
import { useMetadata } from '@/context/MetadataContext';
import { useEffect } from 'react';

export default function Page() {
  const { setMetadata } = useMetadata();
  useEffect(() => {
    setMetadata({
      title: "User List",
      description: "User List",
    });
  }, []);
  
  return (
    <>
      <Users />          
    </>
  );
}

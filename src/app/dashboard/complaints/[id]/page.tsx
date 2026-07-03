'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ComplaintDetailsView } from '@/components/ComplaintDetailsView';

export default function ResidentComplaintDetails() {
  const { id } = useParams() as { id: string };

  return (
    <DashboardLayout>
      <ComplaintDetailsView id={id} role="RESIDENT" />
    </DashboardLayout>
  );
}

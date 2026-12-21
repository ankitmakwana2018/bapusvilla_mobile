import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed inset-x-4 top-16 z-[65] mx-auto flex max-w-md items-center justify-center gap-2 rounded-xl bg-[#B9512D] px-4 py-2 text-xs font-medium text-white shadow-lg">
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>You are offline — showing saved stays & cached data</span>
    </div>
  );
};

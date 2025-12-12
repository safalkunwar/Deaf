'use client';

import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

// Lazy load the main app to avoid SSR issues
const MainApp = React.lazy(() => import('@/components/features/MainApp'));

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-slate-500" />
      </div>
    );
  }

  return (
    <React.Suspense fallback={
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-slate-500" />
      </div>
    }>
      <MainApp />
    </React.Suspense>
  );
}

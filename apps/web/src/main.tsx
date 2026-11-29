import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { queryClient, router } from './router';
import { ConfirmProvider } from '@/components/confirm';
import { registerSW } from 'virtual:pwa-register';
import { UpdateBanner } from '@/components/update-banner';
import { browserEnv, createAppUpdates } from '@/lib/app-update';
import './index.css';

// R-OFF-01: the service worker caches the application for offline use (production builds).
const updates = createAppUpdates(browserEnv());
updates.start(registerSW);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ConfirmProvider>
        <RouterProvider router={router} />
        <UpdateBanner updates={updates} />
      </ConfirmProvider>
    </QueryClientProvider>
  </StrictMode>,
);

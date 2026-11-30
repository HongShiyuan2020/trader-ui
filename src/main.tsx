import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app';
import { env } from '@/config/env';
import { apiClient } from '@/lib/api-client';
import './index.css';

async function bootstrap() {
  if (env.VITE_ENABLE_MOCK) {
    const { mockTransport } = await import('@/lib/mock-adapter');
    apiClient.registerMockTransport(mockTransport);
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void bootstrap();

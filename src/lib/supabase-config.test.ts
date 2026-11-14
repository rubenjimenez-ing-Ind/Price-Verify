import { afterEach, describe, expect, it } from 'vitest';
import { obtenerConfiguracionSupabase } from './supabase-config';

describe('obtenerConfiguracionSupabase', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('prefiere la anon key real antes que la publishable key', () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'sb_publishable_test_publishable';
    process.env.NEXT_PUBLIC_PRICEVERIFYSUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test';

    const config = obtenerConfiguracionSupabase();

    expect(config).not.toBeNull();
    expect(config?.anonKey).toBe('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test');
  });
});

'use server';

import { redirect } from 'next/navigation';
import { authConfig, createSupabaseClient } from '@/lib/supabase';

export async function login(formData: FormData) {
  const config = authConfig();
  if (!config) redirect('/?error=setup');
  const email = formData.get('email');
  const password = formData.get('password');
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password || email.length > 320 || password.length > 1000) {
    redirect('/?error=login');
  }
  let valid = false;
  try {
    const supabase = await createSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (!error && data.user?.id.toLowerCase() === config.owner) {
        valid = true;
      } else if (data.session) {
        await supabase.auth.signOut({ scope: 'local' });
      }
    }
  } catch {
    valid = false;
  }
  if (!valid) redirect('/?error=login');
  redirect('/');
}

export async function logout() {
  let failed = false;
  try {
    const supabase = await createSupabaseClient();
    if (!supabase) failed = true;
    else {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) failed = true;
    }
  } catch { failed = true; }
  redirect(failed ? '/?error=logout' : '/');
}

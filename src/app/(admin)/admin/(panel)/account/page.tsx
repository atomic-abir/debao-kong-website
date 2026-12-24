import { PasswordForm } from '@/components/admin/Parts';
import { requireUser } from '@/lib/auth';
import { MIN_PASSWORD } from '@/lib/password';

export const metadata = { title: 'Account' };
export default async function Account() {
  const u = await requireUser();
  return <><h1>Account</h1><p className="a-note">Signed in as {u.email}. Changing the password signs out every other device.</p><PasswordForm email={u.email} min={MIN_PASSWORD} /></>;
}

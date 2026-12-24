import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/admin/Parts';
import { currentUser } from '@/lib/auth';

export const metadata = { title: 'Sign in' };
export default async function Login() {
  if (await currentUser()) redirect('/admin');
  return <main className="a-gate"><h1 translate="no">Debao Kong</h1><p className="a-note">Website dashboard</p><LoginForm /></main>;
}

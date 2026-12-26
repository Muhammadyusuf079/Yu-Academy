import { redirect } from 'next/navigation';
import WelcomePageClient from './WelcomePageClient';

export const dynamic = 'force-dynamic';

export default function WelcomePage() {
  if (process.env.REQUIRE_ACCOUNT !== 'true') redirect('/');
  return <WelcomePageClient />;
}

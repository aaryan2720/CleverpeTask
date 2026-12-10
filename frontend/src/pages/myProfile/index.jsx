import Card from '../../components/Card';
import { useAuth } from '../../store/AuthContext';

export default function MyProfile() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-[#0F172A]">
          Settings &amp; Profile
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Manage your Team B administrator account details.
        </p>
      </div>

      <Card title="Admin Profile" subtitle="Signed-in session details">
        <div className="space-y-2 text-[13px]">
          <p className="text-[#475569]">
            Name:{' '}
            <span className="font-semibold text-[#0F172A]">
              {user?.name || 'Admin'}
            </span>
          </p>
          <p className="text-[#475569]">
            Email:{' '}
            <span className="font-semibold text-[#0F172A]">
              {user?.email || 'admin@cleverpe.com'}
            </span>
          </p>
          <p className="text-[#475569]">
            Role:{' '}
            <span className="font-semibold text-[#0F172A]">
              {user?.role || 'Admin'}
            </span>
          </p>
        </div>
      </Card>
    </div>
  );
}

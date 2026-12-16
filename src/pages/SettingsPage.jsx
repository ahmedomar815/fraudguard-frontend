import PageTitle from '../components/PageTitle.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function SettingsPage() {
  const { user } = useAuth();
  return <>
    <PageTitle eyebrow="Your workspace" title="Workspace Settings" description="Review your signed-in profile and available account features." />
    <div className="settings-grid">
      <section className="panel settings-card">
        <h2>Profile</h2>
        <label>Name<input className="control" value={user?.fullName || ''} readOnly /></label>
        <label>Email<input className="control" value={user?.email || ''} type="email" readOnly /></label>
        <label>Role<input className="control" value={user?.roles?.join(', ') || ''} readOnly /></label>
        <p className="muted-text">Profile changes are not available yet.</p>
      </section>
      <section className="panel settings-card">
        <h2>Notifications</h2>
        <p className="muted-text">Notification preferences are not stored by the backend yet.</p>
      </section>
      <section className="panel settings-card">
        <h2>Security</h2>
        <p className="muted-text">The backend supports sign-in and sign-out. Password reset and two-factor authentication are not implemented yet.</p>
      </section>
    </div>
  </>;
}

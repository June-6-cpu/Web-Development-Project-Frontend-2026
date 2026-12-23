
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import '../AccountSettings.css';

function AccountSettings() {
  const { user, updateProfile, changePassword } = useAuth();

  const [profile, setProfile] = useState({
    fullName: '',
    phoneNumber: '',
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [profileMessage, setProfileMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (user) {
      setProfile({
        fullName: user.fullName || '',
        phoneNumber: user.phoneNumber || '',
      });
    }
  }, [user]);

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileMessage('');
    setProfileError('');

    try {
      await updateProfile(profile);
      setProfileMessage('Profile updated successfully!');
    } catch (error) {
      setProfileError(error.message);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPasswordMessage('');
    setPasswordError('');

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    try {
      await changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });

      setPasswordMessage('Password changed successfully!');
      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      setPasswordError(error.message);
    }
  }

  return (
    <div className="account-settings">
      <h1>Account Settings</h1>
      <p>Manage your personal information and password.</p>

      <section className="settings-card">
        <h2>Personal Information</h2>

        <form onSubmit={handleProfileSubmit}>
          <label>Full Name</label>
          <input
            type="text"
            required
            minLength="2"
            maxLength="100"
            value={profile.fullName}
            onChange={(e) =>
              setProfile({ ...profile, fullName: e.target.value })
            }
          />

          <label>Email</label>
          <input type="email" value={user?.email || ''} disabled />

          <label>Phone Number</label>
          <input
            type="tel"
            required
            value={profile.phoneNumber}
            onChange={(e) =>
              setProfile({ ...profile, phoneNumber: e.target.value })
            }
          />

          <button type="submit">Save Changes</button>

          {profileMessage && <p className="success-message">{profileMessage}</p>}
          {profileError && <p className="error-message">{profileError}</p>}
        </form>
      </section>

      <section className="settings-card">
        <h2>Change Password</h2>

        <form onSubmit={handlePasswordSubmit}>
          <label>Current Password</label>
          <input
            type="password"
            required
            value={passwords.currentPassword}
            onChange={(e) =>
              setPasswords({ ...passwords, currentPassword: e.target.value })
            }
          />

          <label>New Password</label>
          <input
            type="password"
            required
            minLength="8"
            value={passwords.newPassword}
            onChange={(e) =>
              setPasswords({ ...passwords, newPassword: e.target.value })
            }
          />

          <label>Confirm New Password</label>
          <input
            type="password"
            required
            minLength="8"
            value={passwords.confirmPassword}
            onChange={(e) =>
              setPasswords({ ...passwords, confirmPassword: e.target.value })
            }
          />

          <button type="submit">Change Password</button>

          {passwordMessage && (
            <p className="success-message">{passwordMessage}</p>
          )}
          {passwordError && <p className="error-message">{passwordError}</p>}
        </form>
      </section>
    </div>
  );
}

export default AccountSettings;

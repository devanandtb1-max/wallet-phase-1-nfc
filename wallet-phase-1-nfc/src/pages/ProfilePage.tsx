import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import type { UserProfile } from '../types';
import { getProfile } from '../utils/storage';
import { ProfileCard } from '../components/ProfileCard';

type RouteParams = {
  username?: string;
};

export function ProfilePage() {
  const { username } = useParams<RouteParams>();
  const [profile, setProfile] = useState<UserProfile | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    if (username) {
      setLoading(true);
      getProfile(username).then((data) => {
        if (isMounted) {
          setProfile(data);
          setLoading(false);
        }
      });
    } else {
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [username]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '4rem', color: '#38bdf8' }}>
        <div className="animate-pulse-glow" style={{ fontSize: '2rem', marginBottom: '1rem' }}>⚡</div>
        <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>Loading NFC Smart Profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div style={{ textAlign: 'center', marginTop: '3rem', color: '#f8fafc' }}>
        <h2>User not found</h2>
        <p>No profile exists for "{username}".</p>
      </div>
    );
  }

  return <ProfileCard profile={profile} />;
}
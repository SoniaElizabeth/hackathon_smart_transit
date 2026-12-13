import { Redirect } from 'expo-router';
import { useAuth } from '../services/authContext';

export default function IndexScreen() {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  return <Redirect href={user ? '/dashboard' : '/login'} />;
}
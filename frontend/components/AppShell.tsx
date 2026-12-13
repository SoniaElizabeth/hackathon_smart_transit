import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

const navigation = [
  { label: 'Dashboard', route: '/dashboard', icon: 'grid-outline' },
  { label: 'Routes', route: '/routes', icon: 'map-outline' },
  { label: 'Tracking', route: '/tracking', icon: 'navigate-outline' },
  { label: 'Schedules', route: '/schedules', icon: 'calendar-outline' },
  { label: 'Passes', route: '/passes', icon: 'ticket-outline' },
  { label: 'Alerts', route: '/alerts', icon: 'notifications-outline' },
  { label: 'Profile', route: '/profile', icon: 'person-outline' },
] as const;

export function AppShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const isDesktop = width >= 900;

  return (
    <View style={styles.root}>
      {isDesktop ? (
        <View style={styles.sidebar}>
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <Ionicons name="bus" size={22} color="#FFFFFF" />
            </View>
            <Text style={styles.brandText}>SMART TRANSIT</Text>
          </View>
          <View style={styles.nav}>
            {navigation.map((item) => {
              const active = pathname === item.route;
              return (
                <Pressable
                  key={item.route}
                  onPress={() => router.push(item.route)}
                  style={[styles.navItem, active && styles.navItemActive]}
                >
                  <Ionicons
                    name={item.icon}
                    size={20}
                    color={active ? '#2563EB' : '#64748B'}
                  />
                  <Text style={[styles.navText, active && styles.navTextActive]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      <View style={styles.main}>
        <View style={styles.header}>
          <View>
            {!isDesktop ? (
              <Text style={styles.mobileBrand}>SMART TRANSIT</Text>
            ) : null}
            <Text style={styles.pageTitle}>{title}</Text>
          </View>
          <Pressable
            style={styles.profileButton}
            onPress={() => router.push('/profile')}
          >
            <Ionicons name="person-circle-outline" size={28} color="#2563EB" />
          </Pressable>
        </View>
        <View style={styles.content}>{children}</View>
      </View>

      {!isDesktop ? (
        <View style={styles.bottomNav}>
          {navigation.slice(0, 5).map((item) => {
            const active = pathname === item.route;
            return (
              <Pressable
                key={item.route}
                onPress={() => router.push(item.route)}
                style={styles.bottomItem}
              >
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={active ? '#2563EB' : '#94A3B8'}
                />
                <Text style={[styles.bottomText, active && styles.bottomTextActive]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, minHeight: '100%', flexDirection: 'row', backgroundColor: '#F5F7FB' },
  sidebar: {
    width: 230,
    backgroundColor: '#FFFFFF',
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 8, marginBottom: 28 },
  brandMark: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#142B4A', alignItems: 'center', justifyContent: 'center' },
  brandText: { color: '#142B4A', fontSize: 14, fontWeight: '800', letterSpacing: 0.5 },
  nav: { gap: 6 },
  navItem: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 46, borderRadius: 10, paddingHorizontal: 12 },
  navItemActive: { backgroundColor: '#EFF6FF' },
  navText: { color: '#64748B', fontSize: 14, fontWeight: '600' },
  navTextActive: { color: '#2563EB' },
  main: { flex: 1, minWidth: 0 },
  header: {
    height: 72,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    paddingHorizontal: 28,
  },
  pageTitle: { color: '#142B4A', fontSize: 20, fontWeight: '800' },
  mobileBrand: { color: '#2563EB', fontSize: 10, fontWeight: '800', letterSpacing: 1, marginBottom: 2 },
  profileButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1, padding: 24, overflow: 'hidden' },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 68,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
  },
  bottomItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  bottomText: { color: '#94A3B8', fontSize: 10, fontWeight: '600' },
  bottomTextActive: { color: '#2563EB' },
});

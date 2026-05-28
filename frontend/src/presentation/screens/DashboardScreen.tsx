import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { ClientRepositoryImpl } from '../../data/repositories/ClientRepositoryImpl';
import { Client } from '../../domain/entities/Client';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { router, useFocusEffect } from 'expo-router';

const clientRepository = new ClientRepositoryImpl();

export default function DashboardScreen() {
  const { logout, user, token } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isMoreLoading, setIsMoreLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchClients = async (pageNum: number, searchQuery: string, append: boolean = false) => {
    try {
      if (pageNum === 1 && !append) {
        setIsLoading(true);
      } else {
        setIsMoreLoading(true);
      }

      const data = await clientRepository.list(searchQuery, pageNum);
      
      setClients((prev) => (append ? [...prev, ...data.items] : data.items));
      setPage(data.pagination.current_page);
      setLastPage(data.pagination.last_page);
      setTotal(data.pagination.total);
    } catch (e) {
      console.error('Failed to load clients:', e);
    } finally {
      setIsLoading(false);
      setIsMoreLoading(false);
      setIsRefreshing(false);
    }
  };

  // Re-fetch clients whenever screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (!token) return;

      fetchClients(1, search, false);
    }, [search, token])
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchClients(1, search, false);
  };

  const handleLoadMore = () => {
    if (page < lastPage && !isMoreLoading) {
      fetchClients(page + 1, search, true);
    }
  };

  const renderClientItem = ({ item }: { item: Client }) => (
    <Pressable
      style={({ pressed }) => [styles.clientCard, pressed && styles.cardPressed]}
      onPress={() => router.push(`/client/${item.id}`)}
    >
      <View style={styles.clientInfo}>
        <Text style={styles.clientName}>{item.full_name}</Text>
        {item.company_name ? <Text style={styles.clientCompany}>{item.company_name}</Text> : null}
        <Text style={styles.clientEmail}>{item.email}</Text>
      </View>
      <View style={styles.arrowContainer}>
        <Text style={styles.arrow}>➔</Text>
      </View>
    </Pressable>
  );

  const renderFooter = () => {
    if (!isMoreLoading) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#6366f1" />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.welcomeText}>Hello,</Text>
            <Text style={styles.userText}>{user?.name || 'User'}</Text>
          </View>
          <Pressable style={styles.logoutButton} onPress={logout}>
            <Text style={styles.logoutText}>Logout</Text>
          </Pressable>
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search clients by name, email..."
            placeholderTextColor="#94a3b8"
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Clients ({total})</Text>
        <Pressable style={styles.addButton} onPress={() => router.push('/client/add-edit')}>
          <Text style={styles.addButtonText}>+ Add Client</Text>
        </Pressable>
      </View>

      {isLoading ? (
        <View style={styles.centerLoader}>
          <ActivityIndicator size="large" color="#6366f1" />
        </View>
      ) : (
        <FlatList
          data={clients}
          renderItem={renderClientItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor="#6366f1"
              colors={['#6366f1']}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.2}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No clients found.</Text>
              <Text style={styles.emptySubtext}>Add a client to get started managing projects.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 20,
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 14,
    color: '#94a3b8',
  },
  userText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#f8fafc',
  },
  logoutButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  logoutText: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '700',
  },
  searchContainer: {
    width: '100%',
  },
  searchInput: {
    backgroundColor: '#0f172a',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
    color: '#f8fafc',
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 24,
    marginBottom: 16,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#cbd5e1',
  },
  addButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  listContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    flexGrow: 1,
  },
  clientCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  clientInfo: {
    flex: 1,
    marginRight: 16,
  },
  clientName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 4,
  },
  clientCompany: {
    fontSize: 13,
    color: '#818cf8',
    fontWeight: '600',
    marginBottom: 4,
  },
  clientEmail: {
    fontSize: 13,
    color: '#94a3b8',
  },
  arrowContainer: {
    justifyContent: 'center',
  },
  arrow: {
    color: '#6366f1',
    fontSize: 16,
  },
  centerLoader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#cbd5e1',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});

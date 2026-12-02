// src/screens/HomeScreen.tsx
import React, { useMemo } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ListRenderItem,
} from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { EmptyView } from '../components/EmptyView';
import { ErrorView } from '../components/ErrorView';
import { LoadingView } from '../components/LoadingView';
import { useItems } from '../hooks/useItems';
import { useUserPreferences } from '../hooks/useUserPreferences';
import { formatListing } from '../utils/format';
import { getErrorMessage } from '../services/api';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';
import type { Item } from '../types';
import type { HomeStackParamList } from '../navigation/types';

type HomeScreenNavProp = NativeStackNavigationProp<HomeStackParamList, 'HomeList'>;

const FILTER_OPTIONS = ['todas', 'adopción', 'venta'] as const;

interface ItemCardProps {
  item: Item;
  compact: boolean;
  onPress: () => void;
}

function ItemCard({ item, compact, onPress }: ItemCardProps): React.JSX.Element {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        pressed && styles.cardPressed,
      ]}
      onPress={onPress}
      testID={`item-card-${item.id}`}
    >
      <Image
        source={{ uri: item.image }}
        style={[styles.thumbnail, compact && styles.thumbnailCompact]}
      />
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.name}
        </Text>
        {!compact && (
          <Text style={styles.cardDescription} numberOfLines={2}>
            {item.description}
          </Text>
        )}
        <Text style={[styles.cardBadge, item.listing === 'sale' && styles.cardBadgeSale]}>
          {formatListing(item)}
        </Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

export function HomeScreen(): React.JSX.Element {
  const navigation = useNavigation<HomeScreenNavProp>();
  const { data, isLoading, isError, error, isFetching, refetch } = useItems();
  const {
    defaultSpecies,
    setDefaultSpecies,
    compactView,
    toggleCompactView,
  } = useUserPreferences();

  const items = useMemo(() => {
    const list = data ?? [];
    if (defaultSpecies === 'todas') return list;
    if (defaultSpecies === 'venta') {
      return list.filter((entry) => entry.listing === 'sale');
    }
    return list.filter((entry) => entry.listing !== 'sale');
  }, [data, defaultSpecies]);

  if (isLoading) {
    return <LoadingView message="Buscando mascotas..." />;
  }

  if (isError) {
    return <ErrorView message={getErrorMessage(error)} onRetry={refetch} />;
  }

  const renderItem: ListRenderItem<Item> = ({ item }) => (
    <ItemCard
      item={item}
      compact={compactView}
      onPress={() =>
        navigation.navigate('HomeDetail', { id: item.id, name: item.name })
      }
    />
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshing={isFetching}
        onRefresh={refetch}
        ListEmptyComponent={
          <EmptyView
            title="Sin resultados para este filtro"
            subtitle="Cambia la preferencia guardada o registra una mascota."
          />
        }
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <Text style={styles.sectionLabel}>
              {items.length} mascotas mostradas · pref: {defaultSpecies}
            </Text>

            <View style={styles.toolbar}>
              <View style={styles.chipsRow}>
                {FILTER_OPTIONS.map((option) => {
                  const active = defaultSpecies === option;
                  return (
                    <Pressable
                      key={option}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setDefaultSpecies(option)}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {option}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable style={styles.compactBtn} onPress={toggleCompactView}>
                <Text style={styles.compactBtnText}>
                  {compactView ? 'Normal' : 'Compacta'}
                </Text>
              </Pressable>
            </View>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  list: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  headerBlock: {
    marginBottom: SPACING.sm,
    gap: SPACING.xs,
  },
  sectionLabel: {
    ...TYPOGRAPHY.label,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  chip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  chipActive: {
    backgroundColor: COLORS.textPrimary,
    borderColor: COLORS.textPrimary,
  },
  chipText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textPrimary,
    textTransform: 'capitalize',
  },
  chipTextActive: {
    color: COLORS.background,
  },
  compactBtn: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  compactBtnText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textPrimary,
  },
  separator: {
    height: SPACING.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  cardCompact: {
    paddingVertical: SPACING.sm,
  },
  cardPressed: {
    opacity: 0.7,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surface,
  },
  thumbnailCompact: {
    width: 42,
    height: 42,
  },
  cardContent: {
    flex: 1,
    gap: SPACING.xs,
  },
  cardTitle: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
  },
  cardDescription: {
    ...TYPOGRAPHY.caption,
  },
  cardBadge: {
    ...TYPOGRAPHY.label,
    color: COLORS.success,
  },
  cardBadgeSale: {
    color: COLORS.warning,
  },
  chevron: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textMuted,
  },
});
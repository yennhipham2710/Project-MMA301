import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Image,
} from "react-native";

import { Feather, Ionicons } from "@expo/vector-icons";

import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../../config/firebase";

import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

import { COLORS, SIZES, RADIUS, SHADOW } from "../../constants/theme";

const CATEGORIES = ["Tất cả", "Áo", "Quần", "Váy", "Phụ kiện", "Giày dép"];

const CAT_COLORS = {
  "Áo": "#EBF5FB",
  "Quần": "#E8F8F5",
  "Váy": "#FEF9E7",
  "Phụ kiện": "#F5EEF8",
  "Giày dép": "#FDEDEC",
};

export default function HomeScreen({ navigation }) {
  const { addToCart, totalItems } = useCart();
  const { userProfile } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedCat, setSelectedCat] = useState("Tất cả");
  const [search, setSearch] = useState("");

  const fetchProducts = useCallback(async () => {
    try {
      const q = query(
        collection(db, "products"),
        orderBy("createdAt", "desc")
      );

      const snap = await getDocs(q);

      setProducts(
        snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }))
      );
    } catch (err) {
      console.error("fetchProducts:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, []);

  const filtered = products.filter((p) => {
    const matchCat =
      selectedCat === "Tất cả" || p.category === selectedCat;

    const matchSearch = p.name
      ?.toLowerCase()
      .includes(search.toLowerCase());

    return matchCat && matchSearch;
  });

  const formatPrice = (n) =>
    n?.toLocaleString("vi-VN") + "đ";

  const renderProduct = ({ item, index }) => (
    <TouchableOpacity
      style={[
        S.card,
        index % 2 === 0
          ? { marginRight: 6 }
          : { marginLeft: 6 },
      ]}
      onPress={() =>
        navigation.navigate("ProductDetail", {
          product: item,
        })
      }
      activeOpacity={0.9}
    >
      <View
        style={[
          S.cardImg,
          {
            backgroundColor:
              CAT_COLORS[item.category] ||
              COLORS.goldLight,
          },
        ]}
      >
        <Image
          source={{
            uri:
              item.image ||
              "https://cdn-icons-png.flaticon.com/512/3081/3081559.png",
          }}
          style={S.productImg}
        />

        {item.stock <= 5 && item.stock > 0 && (
          <View
            style={[
              S.stockBadge,
              { backgroundColor: COLORS.warning },
            ]}
          >
            <Text style={S.stockText}>
              Còn {item.stock}
            </Text>
          </View>
        )}

        {item.stock === 0 && (
          <View
            style={[
              S.stockBadge,
              { backgroundColor: COLORS.danger },
            ]}
          >
            <Text style={S.stockText}>
              Hết hàng
            </Text>
          </View>
        )}
      </View>

      <View style={S.cardInfo}>
        <Text style={S.cardCat}>
          {item.category}
        </Text>

        <Text style={S.cardName} numberOfLines={2}>
          {item.name}
        </Text>

        <View style={S.priceRow}>
          <Text style={S.cardPrice}>
            {formatPrice(item.price)}
          </Text>

          <TouchableOpacity
            style={[
              S.addBtn,
              item.stock === 0 && S.addBtnOff,
            ]}
            onPress={() =>
              item.stock > 0 && addToCart(item)
            }
            disabled={item.stock === 0}
          >
            <Feather
              name="plus"
              size={18}
              color={COLORS.gold}
            />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={S.root}>
      {/* HEADER */}

      <View style={S.header}>
        <View>
          <Text style={S.greeting}>
            Xin chào,{" "}
            {userProfile?.name
              ?.split(" ")
              .pop() || "bạn"}
          </Text>

          <Text style={S.brand}>Fashion Luxury</Text>
        </View>

        <TouchableOpacity
          style={S.cartBtn}
          onPress={() =>
            navigation.navigate("Cart")
          }
        >
          <Ionicons
            name="cart-outline"
            size={26}
            color={COLORS.gold}
          />

          {totalItems > 0 && (
            <View style={S.badge}>
              <Text style={S.badgeText}>
                {totalItems > 9
                  ? "9+"
                  : totalItems}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* SEARCH */}

      <View style={S.searchWrap}>
        <Feather
          name="search"
          size={18}
          color={COLORS.textMuted}
          style={{ marginRight: 8 }}
        />

        <TextInput
          style={S.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Tìm kiếm sản phẩm..."
          placeholderTextColor={COLORS.textMuted}
        />

        {search.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearch("")}
          >
            <Feather
              name="x"
              size={18}
              color={COLORS.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* CATEGORY */}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={S.catsScroll}
        contentContainerStyle={{
          paddingHorizontal: 16,
          gap: 8,
        }}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[
              S.catPill,
              selectedCat === cat &&
                S.catPillActive,
            ]}
            onPress={() =>
              setSelectedCat(cat)
            }
          >
            <Text
              style={[
                S.catText,
                selectedCat === cat &&
                  S.catTextActive,
              ]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* PRODUCT GRID */}

      {loading ? (
        <View style={S.center}>
          <ActivityIndicator
            size="large"
            color={COLORS.gold}
          />
        </View>
      ) : (
        <FlatList
          data={filtered}
          renderItem={renderProduct}
          keyExtractor={(i) => i.id}
          numColumns={2}
          contentContainerStyle={S.grid}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchProducts();
              }}
              tintColor={COLORS.gold}
            />
          }
          ListEmptyComponent={
            <View style={S.empty}>
              <Ionicons
                name="shirt-outline"
                size={52}
                color={COLORS.textMuted}
              />
              <Text style={S.emptyText}>
                Không có sản phẩm nào
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.cream },

  header: {
    backgroundColor: COLORS.dark,
    paddingTop: 56,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },

  greeting: {
    fontSize: SIZES.sm,
    color: COLORS.textMuted,
    marginBottom: 2,
  },

  brand: {
    fontSize: 32,
    fontWeight: "300",
    color: COLORS.gold,
    letterSpacing: 8,
  },

  cartBtn: {
    position: "relative",
    padding: 4,
  },

  badge: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: COLORS.gold,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },

  badgeText: {
    fontSize: 9,
    fontWeight: "800",
    color: COLORS.dark,
  },

  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    margin: 16,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.sm,
  },

  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: SIZES.md,
    color: COLORS.dark,
  },

  catsScroll: {
    maxHeight: 46,
    marginBottom: 8,
  },

  catPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },

  catPillActive: {
    backgroundColor: COLORS.dark,
    borderColor: COLORS.dark,
  },

  catText: {
    fontSize: SIZES.sm,
    color: COLORS.textMuted,
    fontWeight: "500",
  },

  catTextActive: {
    color: COLORS.gold,
  },

  grid: {
    paddingHorizontal: 10,
    paddingBottom: 20,
  },

  card: {
    flex: 0.5,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    marginBottom: 14,
    overflow: "hidden",
    ...SHADOW.sm,
  },

  cardImg: {
    aspectRatio: 3 / 4,
    overflow: "hidden",
    position: "relative",
  },

  productImg: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  stockBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    borderRadius: RADIUS.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },

  stockText: {
    fontSize: 9,
    fontWeight: "700",
    color: COLORS.white,
  },

  cardInfo: {
    padding: 12,
  },

  cardCat: {
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: COLORS.textMuted,
    marginBottom: 3,
  },

  cardName: {
    fontSize: SIZES.sm,
    fontWeight: "600",
    color: COLORS.dark,
    marginBottom: 8,
    lineHeight: 18,
  },

  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  cardPrice: {
    fontSize: SIZES.md,
    fontWeight: "700",
    color: COLORS.gold,
  },

  addBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.dark,
    alignItems: "center",
    justifyContent: "center",
  },

  addBtnOff: {
    backgroundColor: COLORS.border,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
  },

  empty: {
    alignItems: "center",
    paddingTop: 60,
    gap: 10,
  },

  emptyText: {
    fontSize: SIZES.lg,
    color: COLORS.textMuted,
  },
});
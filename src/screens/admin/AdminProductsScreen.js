import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  TextInput, Modal, Alert, ActivityIndicator, ScrollView,
  RefreshControl, Image
} from "react-native";

import {
  collection, getDocs, addDoc, doc,
  updateDoc, deleteDoc, serverTimestamp,
  query, orderBy,
} from "firebase/firestore";

import { db } from "../../config/firebase";
import { COLORS, SIZES, RADIUS, SHADOW } from "../../constants/theme";
import { Feather, MaterialIcons, Ionicons } from "@expo/vector-icons";

const CATEGORIES = ["Áo", "Quần", "Váy", "Phụ kiện", "Giày dép"];

// Size groups theo danh mục
const SIZE_GROUPS = {
  clothing: { label: "Size quần áo", sizes: ["XS", "S", "M", "L", "XL", "XXL", "3XL"] },
  shoes:    { label: "Size giày",    sizes: ["35", "36", "37", "38", "39", "40", "41", "42", "43", "44"] },
  one_size: { label: "Free size",    sizes: ["Free Size"] },
};

const CATEGORY_SIZE_MAP = {
  "Áo":       "clothing",
  "Quần":     "clothing",
  "Váy":      "clothing",
  "Phụ kiện": "one_size",
  "Giày dép": "shoes",
};

const EMPTY_FORM = {
  name: "",
  category: "Áo",
  price: "",
  stock: "",
  desc: "",
  image: "",
  sizes: ["S", "M", "L"],   // default
};

export default function AdminProductsScreen() {

  const [products,  setProducts]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [refreshing,setRefreshing]= useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [form,    setForm]   = useState(EMPTY_FORM);
  const [editId,  setEditId] = useState(null);
  const [saving,  setSaving] = useState(false);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  // Khi đổi danh mục → reset size về mặc định phù hợp
  const handleCategoryChange = (cat) => {
    const group = CATEGORY_SIZE_MAP[cat] || "clothing";
    const defaults = {
      clothing: ["S", "M", "L"],
      shoes:    ["38", "39", "40"],
      one_size: ["Free Size"],
    };
    setForm((f) => ({ ...f, category: cat, sizes: defaults[group] }));
  };

  // Toggle 1 size trong danh sách đã chọn
  const toggleSize = (size) => {
    setForm((f) => {
      const exists = f.sizes.includes(size);
      if (exists) {
        if (f.sizes.length === 1) return f; // phải có ít nhất 1 size
        return { ...f, sizes: f.sizes.filter((s) => s !== size) };
      }
      return { ...f, sizes: [...f.sizes, size] };
    });
  };

  const fetchProducts = useCallback(async () => {
    try {
      const q    = query(collection(db, "products"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) { console.log(err); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { fetchProducts(); }, []);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
    setModalVisible(true);
  };

  const openEdit = (p) => {
    setForm({
      name:     p.name,
      category: p.category,
      price:    String(p.price),
      stock:    String(p.stock),
      desc:     p.desc || "",
      image:    p.image || "",
      sizes:    Array.isArray(p.sizes) && p.sizes.length > 0 ? p.sizes : ["S", "M", "L"],
    });
    setEditId(p.id);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.price) {
      Alert.alert("Lỗi", "Vui lòng nhập tên và giá");
      return;
    }
    if (!form.sizes || form.sizes.length === 0) {
      Alert.alert("Lỗi", "Vui lòng chọn ít nhất 1 size");
      return;
    }

    setSaving(true);
    try {
      // Sắp xếp sizes theo thứ tự chuẩn
      const group      = CATEGORY_SIZE_MAP[form.category] || "clothing";
      const allSizes   = SIZE_GROUPS[group].sizes;
      const sortedSizes = form.sizes.sort(
        (a, b) => allSizes.indexOf(a) - allSizes.indexOf(b)
      );

      const data = {
        name:      form.name.trim(),
        category:  form.category,
        price:     parseInt(form.price) || 0,
        stock:     parseInt(form.stock) || 0,
        desc:      form.desc.trim(),
        image:     form.image,
        sizes:     sortedSizes,
        updatedAt: serverTimestamp(),
      };

      if (editId) {
        await updateDoc(doc(db, "products", editId), data);
      } else {
        await addDoc(collection(db, "products"), { ...data, createdAt: serverTimestamp() });
      }

      setModalVisible(false);
      fetchProducts();
    } catch (err) {
      Alert.alert("Lỗi", err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id, name) =>
    Alert.alert("Xóa sản phẩm", `Xóa "${name}" ?`, [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa", style: "destructive",
        onPress: async () => { await deleteDoc(doc(db, "products", id)); fetchProducts(); }
      }
    ]);

  const renderProduct = ({ item }) => {
    const sizesDisplay = Array.isArray(item.sizes) && item.sizes.length > 0
      ? item.sizes.join(" · ")
      : "Chưa có size";

    return (
      <View style={S.row}>
        <Image
          source={{ uri: item.image || "https://cdn-icons-png.flaticon.com/512/3081/3081559.png" }}
          style={S.rowImg}
        />
        <View style={S.rowInfo}>
          <Text style={S.rowName} numberOfLines={1}>{item.name}</Text>
          <Text style={S.rowMeta}>{item.category} · Kho: {item.stock}</Text>
          <Text style={S.rowSizes} numberOfLines={1}>📐 {sizesDisplay}</Text>
          <Text style={S.rowPrice}>{item.price?.toLocaleString("vi-VN")}đ</Text>
        </View>
        <View style={S.rowActions}>
          <TouchableOpacity style={S.editBtn} onPress={() => openEdit(item)}>
            <Feather name="edit" size={18} color="#b7950b" />
          </TouchableOpacity>
          <TouchableOpacity style={S.delBtn} onPress={() => handleDelete(item.id, item.name)}>
            <MaterialIcons name="delete-outline" size={20} color="#c0392b" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Lấy danh sách size theo danh mục hiện tại trong form
  const currentSizeGroup = SIZE_GROUPS[CATEGORY_SIZE_MAP[form.category] || "clothing"];

  return (
    <View style={S.root}>

      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchProducts(); }} />
        }
        ListHeaderComponent={
          <View style={S.listHeader}>
            <Text style={S.title}>Sản phẩm ({products.length})</Text>
            <TouchableOpacity style={S.addBtn} onPress={openAdd}>
              <Text style={S.addBtnText}>+ Thêm mới</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {loading && <ActivityIndicator style={S.loader} color={COLORS.gold} />}

      {/* ── MODAL ── */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <View style={S.modal}>

          {/* Modal header */}
          <View style={S.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={S.modalClose}>✕</Text>
            </TouchableOpacity>
            <Text style={S.modalTitle}>
              {editId ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm"}
            </Text>
            <TouchableOpacity onPress={handleSave}>
              {saving
                ? <ActivityIndicator color={COLORS.gold} />
                : <Text style={S.modalSave}>Lưu</Text>
              }
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>

            {/* Image */}
            {form.image ? (
              <Image source={{ uri: form.image }} style={S.previewImg} resizeMode="cover" />
            ) : (
              <View style={S.previewPlaceholder}>
                <Ionicons name="image-outline" size={40} color={COLORS.textMuted} />
                <Text style={{ color: COLORS.textMuted, fontSize: SIZES.sm, marginTop: 6 }}>Chưa có ảnh</Text>
              </View>
            )}

            <Text style={S.fieldLabel}>LINK ẢNH</Text>
            <TextInput
              style={S.fieldInput}
              value={form.image}
              onChangeText={set("image")}
              placeholder="https://image..."
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={S.fieldLabel}>TÊN SẢN PHẨM *</Text>
            <TextInput
              style={S.fieldInput}
              value={form.name}
              onChangeText={set("name")}
              placeholder="Nhập tên sản phẩm"
              placeholderTextColor={COLORS.textMuted}
            />

            <View style={S.rowFields}>
              <View style={{ flex: 1 }}>
                <Text style={S.fieldLabel}>GIÁ (đ) *</Text>
                <TextInput
                  style={S.fieldInput}
                  value={form.price}
                  onChangeText={set("price")}
                  keyboardType="numeric"
                  placeholder="299000"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={S.fieldLabel}>SỐ LƯỢNG</Text>
                <TextInput
                  style={S.fieldInput}
                  value={form.stock}
                  onChangeText={set("stock")}
                  keyboardType="numeric"
                  placeholder="100"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </View>

            <Text style={S.fieldLabel}>MÔ TẢ</Text>
            <TextInput
              style={[S.fieldInput, { height: 72, textAlignVertical: "top" }]}
              value={form.desc}
              onChangeText={set("desc")}
              multiline
              placeholder="Mô tả sản phẩm..."
              placeholderTextColor={COLORS.textMuted}
            />

            {/* Category */}
            <Text style={S.fieldLabel}>DANH MỤC</Text>
            <View style={S.chipRow}>
              {CATEGORIES.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[S.chip, form.category === c && S.chipActive]}
                  onPress={() => handleCategoryChange(c)}
                >
                  <Text style={[S.chipText, form.category === c && S.chipTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* ── SIZE PICKER ── */}
            <View style={S.sizeSection}>
              <View style={S.sizeSectionHeader}>
                <Ionicons name="resize-outline" size={16} color={COLORS.gold} />
                <Text style={S.sizeTitle}>{currentSizeGroup.label}</Text>
                <Text style={S.sizeHint}>Đã chọn: {form.sizes.length}</Text>
              </View>

              <View style={S.chipRow}>
                {currentSizeGroup.sizes.map((size) => {
                  const selected = form.sizes.includes(size);
                  return (
                    <TouchableOpacity
                      key={size}
                      style={[S.sizeChip, selected && S.sizeChipActive]}
                      onPress={() => toggleSize(size)}
                      activeOpacity={0.75}
                    >
                      {selected && (
                        <Ionicons name="checkmark" size={10} color={COLORS.dark} style={{ marginRight: 3 }} />
                      )}
                      <Text style={[S.sizeChipText, selected && S.sizeChipTextActive]}>
                        {size}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Select all / Clear */}
              <View style={{ flexDirection: "row", gap: 10, marginTop: 8 }}>
                <TouchableOpacity
                  style={S.quickBtn}
                  onPress={() => setForm((f) => ({ ...f, sizes: [...currentSizeGroup.sizes] }))}
                >
                  <Text style={S.quickBtnText}>Chọn tất cả</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[S.quickBtn, { borderColor: COLORS.danger }]}
                  onPress={() => setForm((f) => ({ ...f, sizes: [currentSizeGroup.sizes[0]] }))}
                >
                  <Text style={[S.quickBtnText, { color: COLORS.danger }]}>Bỏ chọn</Text>
                </TouchableOpacity>
              </View>

              {/* Preview selected */}
              {form.sizes.length > 0 && (
                <View style={S.sizePreview}>
                  <Text style={S.sizePreviewLabel}>📐 Các size có sẵn:</Text>
                  <Text style={S.sizePreviewValue}>{form.sizes.join("  ·  ")}</Text>
                </View>
              )}
            </View>

          </ScrollView>
        </View>
      </Modal>

    </View>
  );
}

const S = StyleSheet.create({
  root:        { flex: 1, backgroundColor: COLORS.cream },
  listHeader:  { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  title:       { fontSize: SIZES.xl, fontWeight: "600", color: COLORS.dark },
  addBtn:      { backgroundColor: COLORS.dark, paddingHorizontal: 16, paddingVertical: 8, borderRadius: RADIUS.md },
  addBtnText:  { color: COLORS.gold, fontWeight: "600" },

  row:         { backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: 14, marginBottom: 10, flexDirection: "row", alignItems: "center", gap: 12, ...SHADOW.sm },
  rowImg:      { width: 58, height: 58, borderRadius: 10 },
  rowInfo:     { flex: 1 },
  rowName:     { fontSize: 15, fontWeight: "600", color: COLORS.dark },
  rowMeta:     { fontSize: 12, color: COLORS.textMuted },
  rowSizes:    { fontSize: 11, color: COLORS.gold, marginTop: 2 },
  rowPrice:    { fontSize: 15, fontWeight: "700", color: COLORS.dark, marginTop: 2 },
  rowActions:  { flexDirection: "row", gap: 8 },
  editBtn:     { width: 36, height: 36, borderRadius: 8, backgroundColor: "#FEF9E7", alignItems: "center", justifyContent: "center" },
  delBtn:      { width: 36, height: 36, borderRadius: 8, backgroundColor: "#FDEDEC", alignItems: "center", justifyContent: "center" },

  loader:      { position: "absolute", top: "50%", alignSelf: "center" },

  modal:       { flex: 1, backgroundColor: COLORS.cream },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20, paddingTop: 56, backgroundColor: COLORS.dark },
  modalClose:  { fontSize: 20, color: COLORS.textMuted, width: 36 },
  modalTitle:  { fontSize: 18, fontWeight: "600", color: COLORS.gold },
  modalSave:   { color: COLORS.gold, fontWeight: "700", width: 36, textAlign: "right" },

  previewImg:  { width: "100%", height: 160, borderRadius: RADIUS.lg, marginBottom: 16, backgroundColor: COLORS.border },
  previewPlaceholder: { width: "100%", height: 120, borderRadius: RADIUS.lg, marginBottom: 16, backgroundColor: COLORS.border, alignItems: "center", justifyContent: "center" },

  rowFields:   { flexDirection: "row", gap: 12 },

  fieldLabel:  { fontSize: 10, fontWeight: "700", letterSpacing: 2, marginBottom: 8, color: COLORS.textMuted },
  fieldInput:  { backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 16, fontSize: SIZES.md, color: COLORS.dark },

  chipRow:     { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  chip:        { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.white },
  chipActive:  { backgroundColor: COLORS.dark, borderColor: COLORS.dark },
  chipText:    { fontSize: SIZES.sm, color: COLORS.textMuted, fontWeight: "500" },
  chipTextActive: { color: COLORS.gold },

  // Size section
  sizeSection: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: 16, marginBottom: 20, borderWidth: 1.5, borderColor: COLORS.border,
  },
  sizeSectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
  sizeTitle:   { flex: 1, fontSize: SIZES.base, fontWeight: "700", color: COLORS.dark },
  sizeHint:    { fontSize: SIZES.xs, color: COLORS.textMuted, fontWeight: "500" },

  sizeChip:    {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 14, paddingVertical: 9,
    borderRadius: RADIUS.full, borderWidth: 1.5,
    borderColor: COLORS.border, backgroundColor: COLORS.cream,
  },
  sizeChipActive:   { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  sizeChipText:     { fontSize: SIZES.sm, color: COLORS.textMuted, fontWeight: "600" },
  sizeChipTextActive: { color: COLORS.dark },

  quickBtn:    { paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.gold },
  quickBtnText:{ fontSize: SIZES.xs, color: COLORS.gold, fontWeight: "600" },

  sizePreview: { marginTop: 12, backgroundColor: COLORS.cream, borderRadius: RADIUS.md, padding: 12, borderLeftWidth: 3, borderLeftColor: COLORS.gold },
  sizePreviewLabel: { fontSize: SIZES.xs, color: COLORS.textMuted, marginBottom: 4, fontWeight: "600" },
  sizePreviewValue: { fontSize: SIZES.sm, color: COLORS.dark, fontWeight: "700", letterSpacing: 0.5 },
});

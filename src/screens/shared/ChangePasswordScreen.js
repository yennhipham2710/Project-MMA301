import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from "firebase/auth";
import { auth } from "../../config/firebase";
import { COLORS, SIZES, RADIUS, SHADOW } from "../../constants/theme";

export default function ChangePasswordScreen({ navigation }) {
  const [currentPw,  setCurrentPw]  = useState("");
  const [newPw,      setNewPw]      = useState("");
  const [confirmPw,  setConfirmPw]  = useState("");
  const [loading,    setLoading]    = useState(false);
  const [showCur,    setShowCur]    = useState(false);
  const [showNew,    setShowNew]    = useState(false);
  const [showConf,   setShowConf]   = useState(false);

  const getStrength = (pw) => {
    if (!pw) return { level: 0, label: "", color: COLORS.border };
    let score = 0;
    if (pw.length >= 8)          score++;
    if (/[A-Z]/.test(pw))        score++;
    if (/[0-9]/.test(pw))        score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    if (score <= 1) return { level: score, label: "Yếu",        color: COLORS.danger };
    if (score === 2) return { level: score, label: "Trung bình", color: COLORS.warning };
    if (score === 3) return { level: score, label: "Tốt",        color: COLORS.info };
    return { level: score, label: "Mạnh", color: COLORS.success };
  };

  const strength = getStrength(newPw);

  const handleChange = async () => {
    if (!currentPw.trim()) { Alert.alert("Lỗi", "Vui lòng nhập mật khẩu hiện tại."); return; }
    if (newPw.length < 6)  { Alert.alert("Lỗi", "Mật khẩu mới phải tối thiểu 6 ký tự."); return; }
    if (newPw !== confirmPw) { Alert.alert("Lỗi", "Xác nhận mật khẩu không khớp."); return; }
    if (newPw === currentPw) { Alert.alert("Lỗi", "Mật khẩu mới phải khác mật khẩu hiện tại."); return; }

    setLoading(true);
    try {
      const user       = auth.currentUser;
      const credential = EmailAuthProvider.credential(user.email, currentPw);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPw);
      Alert.alert(
        "✅ Thành công",
        "Mật khẩu đã được đổi thành công!",
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (e) {
      const msg = {
        "auth/wrong-password":         "Mật khẩu hiện tại không đúng.",
        "auth/invalid-credential":     "Mật khẩu hiện tại không đúng.",
        "auth/too-many-requests":      "Quá nhiều lần thử, vui lòng thử lại sau.",
        "auth/requires-recent-login":  "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.",
      }[e.code] || "Đã xảy ra lỗi. Vui lòng thử lại.";
      Alert.alert("Lỗi", msg);
    } finally {
      setLoading(false);
    }
  };

  const InputField = ({ label, value, onChange, show, setShow, placeholder }) => (
    <View style={{ marginBottom: 16 }}>
      <Text style={S.label}>{label}</Text>
      <View style={S.inputWrap}>
        <TextInput
          style={S.input}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry={!show}
          autoCapitalize="none"
        />
        <TouchableOpacity onPress={() => setShow(!show)} style={S.eyeBtn}>
          <Ionicons name={show ? "eye-off-outline" : "eye-outline"} size={20} color={COLORS.textMuted} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView style={S.root} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={S.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={S.backBtn}>
            <Ionicons name="arrow-back" size={22} color={COLORS.gold} />
          </TouchableOpacity>
          <Text style={S.headerTitle}>Đổi mật khẩu</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Icon Banner */}
        <View style={S.banner}>
          <View style={S.bannerIcon}>
            <Ionicons name="lock-closed" size={40} color={COLORS.gold} />
          </View>
          <Text style={S.bannerTitle}>Bảo mật tài khoản</Text>
          <Text style={S.bannerSub}>Đặt mật khẩu mạnh để bảo vệ tài khoản của bạn</Text>
        </View>

        <View style={S.card}>
          <InputField
            label="Mật khẩu hiện tại *"
            value={currentPw}
            onChange={setCurrentPw}
            show={showCur}
            setShow={setShowCur}
            placeholder="Nhập mật khẩu hiện tại"
          />

          <InputField
            label="Mật khẩu mới *"
            value={newPw}
            onChange={setNewPw}
            show={showNew}
            setShow={setShowNew}
            placeholder="Tối thiểu 6 ký tự"
          />

          {/* Strength bar */}
          {newPw.length > 0 && (
            <View style={{ marginTop: -8, marginBottom: 16 }}>
              <View style={S.strengthBar}>
                {[1, 2, 3, 4].map((i) => (
                  <View
                    key={i}
                    style={[
                      S.strengthSegment,
                      { backgroundColor: i <= strength.level ? strength.color : COLORS.border },
                    ]}
                  />
                ))}
              </View>
              <Text style={[S.strengthLabel, { color: strength.color }]}>
                Độ mạnh: {strength.label}
              </Text>
            </View>
          )}

          <InputField
            label="Xác nhận mật khẩu mới *"
            value={confirmPw}
            onChange={setConfirmPw}
            show={showConf}
            setShow={setShowConf}
            placeholder="Nhập lại mật khẩu mới"
          />

          {/* Hint */}
          <View style={S.hintBox}>
            <Text style={S.hintTitle}>💡 Gợi ý mật khẩu mạnh:</Text>
            {[
              "Ít nhất 8 ký tự",
              "Kết hợp chữ hoa và chữ thường",
              "Thêm số và ký tự đặc biệt (!@#$...)",
            ].map((hint) => (
              <Text key={hint} style={S.hintItem}>• {hint}</Text>
            ))}
          </View>

          <TouchableOpacity
            style={[S.saveBtn, loading && { opacity: 0.6 }]}
            onPress={handleChange}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.dark} />
            ) : (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.dark} />
                <Text style={S.saveBtnText}>CẬP NHẬT MẬT KHẨU</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const S = StyleSheet.create({
  root:   { flex: 1, backgroundColor: COLORS.cream },

  header: {
    backgroundColor: COLORS.dark,
    flexDirection: "row", alignItems: "center",
    paddingTop: 56, paddingBottom: 16, paddingHorizontal: 16,
  },
  backBtn:     { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, textAlign: "center", fontSize: SIZES.lg, fontWeight: "600", color: COLORS.gold, letterSpacing: 1 },

  banner: {
    backgroundColor: COLORS.dark, padding: 28, alignItems: "center", gap: 8, paddingBottom: 32,
  },
  bannerIcon: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: "rgba(201,169,110,0.15)",
    borderWidth: 2, borderColor: "rgba(201,169,110,0.3)",
    alignItems: "center", justifyContent: "center",
    marginBottom: 4,
  },
  bannerTitle: { fontSize: SIZES.xl, fontWeight: "300", color: COLORS.cream },
  bannerSub:   { fontSize: SIZES.sm, color: COLORS.textMuted, textAlign: "center" },

  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    margin: 16, padding: 20, ...SHADOW.sm,
  },

  label:   { fontSize: SIZES.sm, color: COLORS.textMuted, marginBottom: 8, fontWeight: "600" },
  inputWrap: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: COLORS.cream, borderRadius: RADIUS.md,
    borderWidth: 1.5, borderColor: COLORS.border,
    paddingHorizontal: 14,
  },
  input:   { flex: 1, paddingVertical: 12, fontSize: SIZES.md, color: COLORS.dark },
  eyeBtn:  { padding: 8 },

  strengthBar:    { flexDirection: "row", gap: 4, marginBottom: 4 },
  strengthSegment:{ flex: 1, height: 4, borderRadius: 2 },
  strengthLabel:  { fontSize: SIZES.xs, fontWeight: "600" },

  hintBox: {
    backgroundColor: COLORS.cream, borderRadius: RADIUS.md,
    padding: 14, marginBottom: 20,
    borderLeftWidth: 3, borderLeftColor: COLORS.gold,
  },
  hintTitle: { fontSize: SIZES.sm, fontWeight: "600", color: COLORS.dark, marginBottom: 6 },
  hintItem:  { fontSize: SIZES.xs, color: COLORS.textMuted, marginBottom: 3 },

  saveBtn: {
    backgroundColor: COLORS.gold, borderRadius: RADIUS.md,
    paddingVertical: 16, alignItems: "center",
  },
  saveBtnText: { fontSize: SIZES.md, fontWeight: "700", color: COLORS.dark, letterSpacing: 1.5 },
});

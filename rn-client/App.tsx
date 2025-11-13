import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { fetchDisplayImage } from "./src/services/mockEdgeClient";

const STORAGE_KEY = "displayIdentifier";

export default function App() {
  const [displayId, setDisplayId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [image, setImage] = useState<Awaited<
    ReturnType<typeof fetchDisplayImage>
  > | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(null);

  const loadImageForDisplay = useCallback(async (identifier: string) => {
    const trimmed = identifier.trim();

    if (!trimmed) {
      setError("Enter a display identifier to continue.");
      setImage(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const payload = await fetchDisplayImage(trimmed);
      setImage(payload);
      setLastUpdatedAt(new Date());
      await AsyncStorage.setItem(STORAGE_KEY, trimmed);
    } catch (err) {
      setImage(null);
      const message =
        err instanceof Error ? err.message : "Unable to load display image.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const savedId = await AsyncStorage.getItem(STORAGE_KEY);
        if (savedId) {
          setDisplayId(savedId);
          await loadImageForDisplay(savedId);
        }
      } catch {
        setError("Failed to read the saved display identifier.");
      }
    };

    bootstrap();
  }, [loadImageForDisplay]);

  const handleSync = async () => {
    Keyboard.dismiss();
    await loadImageForDisplay(displayId);
  };

  const helperText = useMemo(() => {
    if (loading) {
      return "Talking to the edge function...";
    }

    if (error) {
      return error;
    }

    if (image && lastUpdatedAt) {
      return `Now showing • ${lastUpdatedAt.toLocaleTimeString()}`;
    }

    return "Enter a display identifier to pull its assigned image.";
  }, [loading, error, image, lastUpdatedAt]);

  return (
    <View style={styles.root}>
      {image && (
        <Image
          source={{ uri: image.imageUrl }}
          style={styles.backdropImage}
          accessibilityIgnoresInvertColors
        />
      )}
      <View style={[styles.scrim, image ? styles.scrimVisible : undefined]} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <SafeAreaView style={styles.flex}>
          <View style={styles.content}>
            <Text style={styles.heading}>Display Controller</Text>
            <Text style={styles.subheading}>
              Provide the display identifier to fetch its assigned creative from
              the edge.
            </Text>

            <TextInput
              style={styles.input}
              placeholder="e.g. sf-lobby-01"
              placeholderTextColor="rgba(255,255,255,0.6)"
              value={displayId}
              onChangeText={setDisplayId}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleSync}
            />

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleSync}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#0A0A0A" />
              ) : (
                <Text style={styles.buttonText}>Sync display bro</Text>
              )}
            </TouchableOpacity>

            <Text style={[styles.helper, error && styles.errorText]}>
              {helperText}
            </Text>

            {image && (
              <View style={styles.metaCard}>
                <Text style={styles.metaLabel}>Image title</Text>
                <Text style={styles.metaValue}>{image.title}</Text>
                <Text style={styles.metaAttribution}>{image.attribution}</Text>
              </View>
            )}
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>

      <StatusBar style={image ? "light" : "dark"} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#060606",
  },
  flex: {
    flex: 1,
  },
  backdropImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#080808",
    opacity: 1,
  },
  scrimVisible: {
    opacity: 0.35,
  },
  content: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: 24,
    paddingBottom: 48,
    gap: 16,
  },
  heading: {
    fontSize: 28,
    fontWeight: "700",
    color: "#ffffff",
  },
  subheading: {
    fontSize: 16,
    color: "rgba(255,255,255,0.8)",
  },
  input: {
    width: "100%",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#ffffff",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  button: {
    width: "100%",
    borderRadius: 12,
    paddingVertical: 14,
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonText: {
    fontWeight: "600",
    fontSize: 16,
    color: "#0A0A0A",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  helper: {
    fontSize: 14,
    color: "rgba(255,255,255,0.75)",
  },
  errorText: {
    color: "#FFB4AA",
  },
  metaCard: {
    borderRadius: 16,
    padding: 16,
    backgroundColor: "rgba(0,0,0,0.45)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  metaLabel: {
    fontSize: 12,
    textTransform: "uppercase",
    color: "rgba(255,255,255,0.6)",
    letterSpacing: 1,
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 16,
    color: "#ffffff",
    fontWeight: "600",
  },
  metaAttribution: {
    marginTop: 8,
    color: "rgba(255,255,255,0.5)",
    fontSize: 12,
  },
});

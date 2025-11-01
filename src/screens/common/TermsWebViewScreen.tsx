import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Platform, ActivityIndicator, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system';
import { Linking } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTheme } from '@/theme';
import { BackHeader } from '@/components';

const TERMS_URL = 'https://dtribe.net/TermsConditions/T&C.pdf';

import { useRoute } from '@react-navigation/native';

export const TermsWebViewScreen: React.FC<any> = ({ navigation }) => {
  const { theme } = useTheme();
  const route = useRoute<any>();
  const [isLoading, setIsLoading] = useState(true);
  const [localUri, setLocalUri] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const url: string = (route && route.params && route.params.url) || TERMS_URL;

  // Prevent Android WebView from attempting to download PDFs directly
  // by using Google's viewer which embeds the PDF for in-browser viewing.
  // iOS WebView typically renders PDFs inline; keep original URL there.
  const isPdf = typeof url === 'string' && url.match(/\.pdf(\?|$)/i);
  const viewerUrl = Platform.OS === 'android' && isPdf
    ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(url)}`
    : url;

  const androidUserAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36';

  const renderLoading = () => (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
    </View>
  );

  // Download effect: try caching remote PDF to local file for reliable rendering
  // Sets localUri on success or downloadError on failure
  useEffect(() => {
    let cancelled = false;
    const download = async () => {
      try {
        const remote = url;
        if (!remote) return;
        const filename = remote.split('/').pop() || 'terms.pdf';
        const localPath = `${FileSystem.cacheDirectory}${filename}`;

        const info = await FileSystem.getInfoAsync(localPath);
        if (info.exists) {
          if (!cancelled) setLocalUri(info.uri || localPath);
          return;
        }

        const result = await FileSystem.downloadAsync(remote, localPath);
        if (result && result.status === 200 && !cancelled) {
          if (!cancelled) setLocalUri(result.uri);
        } else if (!cancelled) {
          if (!cancelled) setDownloadError('Failed to download PDF');
        }
      } catch (err) {
        if (!cancelled) setDownloadError(String(err));
      }
    };

    download();
    return () => { cancelled = true; };
  }, [url]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <BackHeader onBackPress={() => navigation.goBack()} />
      <View style={styles.webviewContainer}>
        {/* Download the PDF to local cache and render from there when possible */}
        {/* Download happens in effect below; while downloading show loader */}
        {localUri ? (
          // Render cached file via WebView; if you want native rendering install react-native-pdf
          (() => {
            const fileUri = Platform.OS === 'android' ? `file://${localUri}` : localUri;
            return (
              <WebView
                source={{ uri: fileUri }}
                style={styles.webview}
                originWhitelist={["*"]}
                mixedContentMode="always"
                javaScriptEnabled
                domStorageEnabled
                allowFileAccess
                allowUniversalAccessFromFileURLs
                cacheEnabled
                startInLoadingState
                renderLoading={renderLoading}
                userAgent={Platform.OS === 'android' ? androidUserAgent : undefined}
                onLoadStart={() => setIsLoading(true)}
                onLoadEnd={() => setIsLoading(false)}
              />
            );
          })()
        ) : (
          // No local URI yet — show remote viewerUrl while downloading
          <WebView
            source={{ uri: viewerUrl }}
            style={styles.webview}
            originWhitelist={["*"]}
            mixedContentMode="always"
            javaScriptEnabled
            domStorageEnabled
            allowFileAccess
            allowUniversalAccessFromFileURLs
            cacheEnabled
            startInLoadingState
            renderLoading={renderLoading}
            userAgent={Platform.OS === 'android' ? androidUserAgent : undefined}
            onLoadStart={() => setIsLoading(true)}
            onLoadEnd={() => setIsLoading(false)}
          />
        )}

        {/* Full-screen overlay so loader covers header and entire app area */}
        {isLoading && (
          <View style={[styles.fullscreenOverlay, { backgroundColor: theme.colors.surface + 'cc' }]}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
        )}

        {/* If download failed, show button to open in external browser */}
        {downloadError && (
          <View style={{ position: 'absolute', bottom: 24, left: 24, right: 24 }}>
            <View style={{ alignItems: 'center' }}>
              <View style={{ marginTop: 8 }}>
                <ActivityIndicator size="small" color={theme.colors.error} />
              </View>
            </View>
            <View style={{ marginTop: 12, alignItems: 'center' }}>
              <View style={{ width: 200 }}>
                {/* Open in external browser button */}
                <TouchableOpacity
                  style={{ backgroundColor: theme.colors.primary, padding: 12, borderRadius: 8, alignItems: 'center' }}
                  onPress={() => Linking.openURL(url)}
                >
                  <Text style={{ color: theme.colors.background, fontWeight: '600' }}>Open in browser</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};



const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webviewContainer: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  fullscreenOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
});

export default TermsWebViewScreen;

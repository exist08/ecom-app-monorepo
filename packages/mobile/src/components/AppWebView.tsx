import React from 'react';
import {StyleSheet, View, ActivityIndicator} from 'react-native';
import {WebView} from 'react-native-webview';
import {useBridge, BRIDGE_INJECTED_JS} from '../bridge';

interface AppWebViewProps {
  uri: string;
}

export function AppWebView({uri}: AppWebViewProps) {
  const {webViewRef, onMessage} = useBridge();

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{uri}}
        style={styles.webview}
        // Inject bridge setup before ANY page JS runs
        injectedJavaScriptBeforeContentLoaded={BRIDGE_INJECTED_JS}
        onMessage={onMessage}
        // Block WebView from navigating away to unrelated pages
        onShouldStartLoadWithRequest={request => {
          // Allow the web app's own internal navigation
          const allowedOrigins = [
            'http://localhost:5173',  // dev server
            'https://ecom.myapp.com', // production
          ];
          const isAllowed = allowedOrigins.some(origin =>
            request.url.startsWith(origin),
          );
          if (!isAllowed) {
            console.warn('[Bridge] Blocked navigation to:', request.url);
          }
          return isAllowed;
        }}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color="#6C63FF" />
          </View>
        )}
        // Required for postMessage on both iOS and Android
        javaScriptEnabled
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1},
  webview: {flex: 1},
  loader: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});

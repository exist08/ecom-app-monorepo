import React, {forwardRef, useImperativeHandle} from 'react';
import {StyleSheet, View, ActivityIndicator} from 'react-native';
import {WebView} from 'react-native-webview';
import {useBridge, BRIDGE_INJECTED_JS} from '../bridge';

interface AppWebViewProps {
  uri: string;
}

export interface AppWebViewHandle {
  resync: () => void;
}

export const AppWebView = forwardRef<AppWebViewHandle, AppWebViewProps>(
  ({uri}, ref) => {
    const {webViewRef, onMessage, inject} = useBridge();

    useImperativeHandle(ref, () => ({
      resync: () => {
        inject(`window.bridge?.send({ type: 'READY' })`);
      },
    }));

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
            const allowedOrigins = [
              'http://localhost:5173',  // dev server
              'http://10.0.2.2:5173',   // Android emulator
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
  },
);

const styles = StyleSheet.create({
  container: {flex: 1},
  webview: {flex: 1},
  loader: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});

---
name: build-apk
description: 构建易览 Android APK
---

# 构建 Android APK

一键构建 易览 应用的 Android APK。

## 步骤

1. 同步 Capacitor Web 资源:
   ```bash
   cd android-ui && npx cap sync
   ```

2. 构建 Release APK:
   ```bash
   cd android-ui/android && gradlew assembleRelease
   ```

3. APK 路径:
   ```
   android-ui/android/app/build/outputs/apk/release/app-release.apk
   ```

## 常见问题

- **Gradle 构建失败**: 检查 ANDROID_HOME 环境变量是否指向 `android-ui/android-sdk`
- **Capacitor 同步失败**: 确保 `node_modules` 已安装 (`npm install`)
- **签名问题**: 使用 `iching-release.keystore` 签名

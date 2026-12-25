"""Adds release signing to the Android project that `tauri android init` generates.
Run after init: python3 tools/patch-android.py
Signing details come from src-tauri/gen/android/keystore.properties (written by CI from GitHub secrets)."""
import re, sys
p = 'src-tauri/gen/android/app/build.gradle.kts'
s = open(p).read()
if 'signingConfigs' in s:
    print('already patched'); sys.exit(0)
signing = '''    signingConfigs {
        create("release") {
            val ksFile = rootProject.file("keystore.properties")
            val ks = Properties()
            if (ksFile.exists()) ksFile.inputStream().use { ks.load(it) }
            keyAlias = ks.getProperty("keyAlias")
            keyPassword = ks.getProperty("password")
            storeFile = ks.getProperty("storeFile")?.let { file(it) }
            storePassword = ks.getProperty("password")
        }
    }
    buildTypes {'''
assert s.count('    buildTypes {') == 1, 'unexpected template: buildTypes'
s = s.replace('    buildTypes {', signing, 1)
assert s.count('getByName("release") {') == 1, 'unexpected template: release block'
s = s.replace('getByName("release") {', 'getByName("release") {\n            signingConfig = signingConfigs.getByName("release")', 1)
# Google Play needs target API 36+ for new apps; the template targets 37. Never go below 36.
m = re.search(r'targetSdk = (\d+)', s)
assert m and int(m.group(1)) >= 36, f'targetSdk too low: {m.group(1) if m else None}'
open(p, 'w').write(s)
print('patched: release signing added, targetSdk', m.group(1))

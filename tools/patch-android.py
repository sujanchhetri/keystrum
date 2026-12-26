"""Prepares the Android project that `tauri android init` generates.
Run after init: python3 tools/patch-android.py

1. Adds release signing. Details come from src-tauri/gen/android/keystore.properties,
   which CI writes from GitHub secrets.
2. Adds the AdMob App ID to the Android manifest, read from web/ads.js (the single source).
Safe to run more than once."""
import re

GRADLE = 'src-tauri/gen/android/app/build.gradle.kts'
KEEP_RULES = 'src-tauri/gen/android/app/keystrum-keep.pro'
MANIFEST = 'src-tauri/gen/android/app/src/main/AndroidManifest.xml'

SIGNING = '''    signingConfigs {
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


def patch_gradle():
    s = open(GRADLE).read()
    if 'signingConfigs' not in s:
        assert s.count('    buildTypes {') == 1, 'unexpected template: buildTypes'
        s = s.replace('    buildTypes {', SIGNING, 1)
        assert s.count('getByName("release") {') == 1, 'unexpected template: release block'
        s = s.replace('getByName("release") {',
                      'getByName("release") {\n            signingConfig = signingConfigs.getByName("release")', 1)
    assert '**/*.pro' in s, 'template no longer includes app/*.pro files; add keystrum-keep.pro to proguardFiles'
    # Google Play needs target API 36+ for new apps; the template targets 37. Never go below 36.
    m = re.search(r'targetSdk = (\d+)', s)
    assert m and int(m.group(1)) >= 36, f'targetSdk too low: {m.group(1) if m else None}'
    open(GRADLE, 'w').write(s)
    print('gradle: release signing ready, targetSdk', m.group(1))


def write_keep_rules():
    """Release builds shrink code with R8. Google's ads SDK pulls in WorkManager, whose Room
    database class (WorkDatabase_Impl) is created by name through reflection; if R8 strips or
    renames it the app crashes at launch. The app's Gradle config includes every *.pro file
    in the app folder, so these rules apply automatically."""
    open(KEEP_RULES, 'w').write('''# KeyStrum: keep classes that are created by reflection at runtime
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class androidx.work.impl.WorkDatabase_Impl { *; }
-keep class androidx.work.** { *; }
-keep class androidx.startup.** { *; }
-keep class * implements androidx.startup.Initializer { <init>(); }
''')
    print('r8: keep rules written to', KEEP_RULES)


def patch_manifest():
    app_id = re.search(r"androidAppId:\s*'(ca-app-pub-\d+~\d+)'", open('web/ads.js').read()).group(1)
    mf = open(MANIFEST).read()
    if 'com.google.android.gms.ads.APPLICATION_ID' not in mf:
        assert mf.count('</application>') == 1, 'unexpected manifest'
        mf = mf.replace('</application>',
                        f'    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="{app_id}" />\n    </application>')
        open(MANIFEST, 'w').write(mf)
    print('manifest: AdMob App ID', app_id)


if __name__ == '__main__':
    patch_gradle()
    write_keep_rules()
    patch_manifest()

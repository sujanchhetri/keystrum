// The IDs from AdMob. They are public: they ship inside every app that uses them.
val admobApp = "ca-app-pub-8791656041929131~9957812578"
val admobRewarded = "ca-app-pub-8791656041929131/5494300872"
val sampleRewarded = "ca-app-pub-3940256099942544/5224354917"   // Google's official Android rewarded test unit

plugins {
    id("com.android.library")
}

android {
    namespace = "com.sujanchhetri.keystrum.ads"
    compileSdk = 36

    defaultConfig {
        minSdk = 24
        consumerProguardFiles("consumer-rules.pro")
        manifestPlaceholders["admobApp"] = admobApp
        buildConfigField("String", "REWARDED", "\"$admobRewarded\"")
        buildConfigField("String", "SAMPLE_REWARDED", "\"$sampleRewarded\"")
    }
    buildFeatures {
        buildConfig = true
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_1_8
        targetCompatibility = JavaVersion.VERSION_1_8
    }
}

dependencies {
    implementation("com.google.android.gms:play-services-ads:25.4.0")
    implementation(project(":tauri-android"))
}

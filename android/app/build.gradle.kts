plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "br.com.radarkm.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "br.com.radarkm.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 2
        versionName = "0.2.0-pilot"
    }

    signingConfigs {
        create("release") {
            val keystorePath = System.getenv("RADARKM_KEYSTORE_PATH")
            if (!keystorePath.isNullOrBlank()) {
                storeFile = file(keystorePath)
                storePassword = System.getenv("RADARKM_KEYSTORE_PASS") ?: "radarkm2026"
                keyAlias = System.getenv("RADARKM_KEY_ALIAS") ?: "radarkm"
                keyPassword = System.getenv("RADARKM_KEY_PASS") ?: "radarkm2026"
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            isDebuggable = false
            if (!System.getenv("RADARKM_KEYSTORE_PATH").isNullOrBlank()) {
                signingConfig = signingConfigs.getByName("release")
            }
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
}

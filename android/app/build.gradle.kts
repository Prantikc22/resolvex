import java.util.Properties

plugins { id("com.android.application") }

// Release signing reads android/keystore.properties (never committed). See README.
val keystoreProps = Properties().apply {
    val f = rootProject.file("keystore.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}

// The web origin the app opens. Override with -PresolvexHost=staging.example.com for testing.
val host = (project.findProperty("resolvexHost") as String?) ?: "www.getresolvex.com"

android {
    namespace = "com.resolutex.resolvex"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.resolutex.resolvex"
        minSdk = 24
        targetSdk = 36
        versionCode = 3
        versionName = "2.0.0"
        manifestPlaceholders["hostName"] = host
        manifestPlaceholders["launchUrl"] = "https://$host/app"
        resValue("string", "voice_note_url", "https://$host/app/record?mode=voice_note&start=1")
        resValue("string", "ask_url", "https://$host/app/ask")
        resValue("string", "asset_statements", """[{ "relation": ["delegate_permission/common.handle_all_urls"], "target": { "namespace": "web", "site": "https://$host" } }]""")
    }

    signingConfigs {
        if (keystoreProps.getProperty("storeFile") != null) {
            create("release") {
                storeFile = rootProject.file(keystoreProps.getProperty("storeFile"))
                storePassword = keystoreProps.getProperty("storePassword")
                keyAlias = keystoreProps.getProperty("keyAlias")
                keyPassword = keystoreProps.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.findByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation("com.google.androidbrowserhelper:androidbrowserhelper:2.6.2")
}

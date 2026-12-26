import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
}

// Your own signing key, if there is one. See keystore.properties.example.
val keystore = Properties().apply {
    val file = rootProject.file("keystore.properties")
    if (file.exists()) file.inputStream().use { load(it) }
}

android {
    namespace = "io.github.hiroqt.promptlingquest"
    compileSdk = 36

    defaultConfig {
        applicationId = "io.github.hiroqt.promptlingquest"
        minSdk = 26
        targetSdk = 36
        versionCode = 12
        versionName = "1.0.11"
    }

    signingConfigs {
        if (!keystore.isEmpty) {
            create("release") {
                storeFile = rootProject.file(keystore.getProperty("storeFile"))
                storePassword = keystore.getProperty("storePassword")
                keyAlias = keystore.getProperty("keyAlias")
                keyPassword = keystore.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
            // Without your own key the APK is signed with the debug key: fine to install, not accepted by Google Play.
            signingConfig = signingConfigs.findByName("release") ?: signingConfigs.getByName("debug")
        }
    }

    buildFeatures {
        buildConfig = true
    }
}

dependencies {
    implementation(libs.androidx.activity)
    implementation(libs.androidx.core)
    implementation(libs.androidx.webkit)
}

/** Copies the web game into the app at build time, so there is only ever one copy of it in the repository. */
abstract class PackGame : DefaultTask() {
    @get:InputFiles
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val game: ConfigurableFileCollection

    @get:Internal
    abstract val gameRoot: DirectoryProperty

    @get:OutputDirectory
    abstract val output: DirectoryProperty

    @get:Inject
    abstract val files: FileSystemOperations

    @TaskAction
    fun pack() {
        files.sync {
            from(gameRoot) { include("index.html", "css/**", "js/**") }
            into(output.dir("www"))
        }
    }
}

val packGame = tasks.register<PackGame>("packGame") {
    val root = rootProject.layout.projectDirectory.dir("..")
    gameRoot = root
    game.from(root.file("index.html"), root.dir("css"), root.dir("js"))
}

androidComponents {
    onVariants { it.sources.assets?.addGeneratedSourceDirectory(packGame, PackGame::output) }
}

tasks.register<Copy>("apk") {
    group = "build"
    description = "Builds the release APK and puts it in android/dist."
    dependsOn("assembleRelease")
    from(layout.buildDirectory.dir("outputs/apk/release")) { include("*.apk") }
    into(rootProject.layout.projectDirectory.dir("dist"))
    val version = android.defaultConfig.versionName
    rename { "promptling-quest-$version.apk" }
}

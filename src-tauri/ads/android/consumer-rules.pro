# The ads SDK brings WorkManager, which makes these by name when the app starts. Code shrinking must not remove their constructors, or the app closes before it opens.
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class * extends androidx.work.InputMerger { <init>(); }
-keep class * extends androidx.work.ListenableWorker { <init>(android.content.Context, androidx.work.WorkerParameters); }

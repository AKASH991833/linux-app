set -eu
S=${SDK:-../sdk}
B=$S/android-15
A=$S/android-35/android.jar
O=$(mktemp -d)
java -jar "$S/ecj-3.38.0.jar" -proc:none -1.8 -bootclasspath "$A:$B/core-lambda-stubs.jar" -d "$O" Main.java
"$B/d8" --lib "$A" --min-api 23 --output "$O" "$O"/in/linuxprep/study/*.class
"$B/aapt2" compile --dir res -o "$O/res.zip"
"$B/aapt2" link --manifest AndroidManifest.xml -I "$A" -A web -o "$O/a.apk" "$O/res.zip"
zip -qj "$O/a.apk" "$O/classes.dex"
"$B/zipalign" -f 4 "$O/a.apk" "$O/aligned.apk"
"$B/apksigner" sign --ks "$KEYSTORE" --ks-pass env:PASS --out "$OUT" "$O/aligned.apk"
"$B/apksigner" verify --verbose "$OUT"

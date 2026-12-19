import SwiftUI

@main
struct SwatiApp: App {
    var body: some Scene {
        WindowGroup { SetupView() }
    }
}

/// The app's only screen: how to turn the keyboard on, and a box to try it.
struct SetupView: View {
    @State private var text = ""
    private let green = Color(red: 0.04, green: 0.48, blue: 0.37)

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Text("স্বাতী কীবোর্ড").font(.largeTitle.bold()).foregroundColor(green)
                Text("ফোনেটিক (অভ্র), বাংলা অক্ষরের কীবোর্ড আর শব্দের পরামর্শ। কীবোর্ড ইন্টারনেট ব্যবহার করে না; লেখা ফোনের বাইরে যায় না।")
                    .foregroundColor(.secondary)

                VStack(alignment: .leading, spacing: 10) {
                    step("১", "নিচের বোতাম চাপুন, Settings খুলবে।")
                    step("২", "Keyboards (কীবোর্ড) চাপুন, তারপর ‘স্বাতী বাংলা’ চালু করুন।")
                    step("৩", "যেকোনো জায়গায় লিখতে গিয়ে 🌐 চেপে ধরে ‘স্বাতী বাংলা’ বেছে নিন।")
                }
                Button {
                    if let url = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(url) }
                } label: {
                    Text("Settings খুলুন").bold().frame(maxWidth: .infinity).padding()
                        .background(green).foregroundColor(.white).cornerRadius(12)
                }

                Text("এখানে লিখে দেখুন").font(.headline)
                TextEditor(text: $text)
                    .frame(minHeight: 120)
                    .padding(6)
                    .overlay(RoundedRectangle(cornerRadius: 10).stroke(Color.secondary.opacity(0.4)))

                Text("টিপস").font(.headline)
                Text("""
                • ‘অ⇄’ বা উপরের বোতাম চাপলে ধরন বদলায়: ফোনেটিক → বাংলা অক্ষর → English।
                • ফোনেটিকে উচ্চারণ লিখুন: ami → আমি, bhalobashi → ভালবাসি। বড় হাতের অক্ষর আলাদা: T = ট, t = ত।
                • উপরের সারিতে শব্দ ছুঁয়ে বেছে নিন। আপনার বাছাই মনে থাকে।
                • বাংলা অক্ষরের কীবোর্ডে ⇧ চাপলে স্বরবর্ণ আর যুক্তাক্ষর আসে।
                • আইফোনে কীবোর্ড থেকে মাইক্রোফোন ব্যবহার করতে দেয় না, তাই বলে লেখা এখানে নেই। বলে লিখতে Swati ওয়েব অ্যাপ ব্যবহার করুন।
                """).font(.callout).foregroundColor(.secondary)
            }
            .padding(20)
        }
    }

    private func step(_ n: String, _ t: String) -> some View {
        HStack(alignment: .top, spacing: 10) {
            Text(n).bold().foregroundColor(.white).frame(width: 26, height: 26).background(green).clipShape(Circle())
            Text(t)
        }
    }
}

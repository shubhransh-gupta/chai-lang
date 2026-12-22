// Generated from Chai (.chai) -> Swift (Native ARC + Concurrency + GCD)
import Foundation
import Dispatch
import SwiftUI

struct ChaiCounter: View {
    @State private var cups: Int = 0
    var body: some View {
        VStack {
            Text("Chai Counter: \(cups) cup")
            HStack {
                Button("Ek aur Chai!") {
                    cups = (cups + 1)
                }
                Button("Reset") {
                    cups = 0
                }
            }
        }
    }
}
package dev.chai.app

// Generated from Chai (.chai) -> Kotlin (Android)
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*

@Composable
fun ChaiCounter() {
    var cups by remember { mutableStateOf(0) }
    Column {
        Text("Chai Counter: ${cups} cup")
        Row {
            Button(onClick = {
                cups = (cups + 1)
            }) { Text("Ek aur Chai!") }
            Button(onClick = {
                cups = 0
            }) { Text("Reset") }
        }
    }
}

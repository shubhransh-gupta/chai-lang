package dev.chai.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

// App Lifecycle Delegate
interface AppLifecycleDelegate {
    fun appShuruHua() {}
    fun appActiveHua() {}
    fun appBackgroundGaya() {}
    fun appBandHua() {}
    fun memoryKamHai() {}
}

// Reactive Multi-Subscriber Pub/Sub
class ChaiPublisher<T> {
    private val subscribers = mutableListOf<(T) -> Unit>()
    fun suno(handler: (T) -> Unit) { subscribers.add(handler) }
    fun bhejo(value: T) { subscribers.forEach { it(value) } }
    fun subscriberCount(): Int = subscribers.size
}

// Local Key-Value Storage
private val chaiStore = mutableMapOf<String, String>()
fun rakhoData(key: String, value: String) { chaiStore[key] = value }
fun laoData(key: String): String? = chaiStore[key]

// Declarative ChaiUI Components (Jetpack Compose)
@Composable
fun ChaiUparNeeche(
    spacing: Dp = 12.dp,
    content: @Composable ColumnScope.() -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(spacing), content = content)
}

@Composable
fun ChaiAajuBaju(
    spacing: Dp = 12.dp,
    content: @Composable RowScope.() -> Unit
) {
    Row(horizontalArrangement = Arrangement.spacedBy(spacing), content = content)
}

@Composable
fun ChaiCard(content: @Composable ColumnScope.() -> Unit) {
    Surface(
        shape = RoundedCornerShape(14.dp),
        color = Color(0xFF1E1510)
    ) {
        Column(
            modifier = Modifier.padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            content = content
        )
    }
}

@Composable
fun ChaiText(value: String) {
    Text(text = value)
}

@Composable
fun ChaiButton(label: String, onClick: () -> Unit) {
    Button(
        onClick = onClick,
        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE07B39))
    ) {
        Text(text = label)
    }
}

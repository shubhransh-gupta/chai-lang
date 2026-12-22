package dev.chai.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

// App Jeevan Niyam (Lifecycle Interface)
interface AppJeevanNiyam {
    fun appShuruHua() {}
    fun appSaamneAaya() {}
    fun appPeecheGaya() {}
    fun appBandHua() {}
    fun memoryKamHai() {}
}

// ChaiPrasar (Reactive Multi-Subscriber Pub/Sub)
class ChaiPrasar<T> {
    private val sunneWale = mutableListOf<(T) -> Unit>()
    fun suno(handler: (T) -> Unit) { sunneWale.add(handler) }
    fun bhejo(value: T) { sunneWale.forEach { it(value) } }
    fun sunneWaleGinti(): Int = sunneWale.size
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
fun ChaiDabba(content: @Composable ColumnScope.() -> Unit) {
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
fun ChaiShabd(value: String) {
    Text(text = value)
}

@Composable
fun ChaiDabaao(label: String, onClick: () -> Unit) {
    Button(
        onClick = onClick,
        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE07B39))
    ) {
        Text(text = label)
    }
}

// Large-Scale Commerce APIs (ChaiSoochi, ChaiNaksha, ChaiYatra)
@Composable
fun <T> ChaiSoochi(items: List<T>, renderItem: @Composable (T) -> Unit) {
    androidx.compose.foundation.lazy.LazyColumn(
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        items(items.size) { index ->
            renderItem(items[index])
        }
    }
}

@Composable
fun ChaiNaksha(lat: Double, lng: Double, label: String = "Live Location") {
    ChaiDabba {
        ChaiShabd("📍 $label")
        ChaiShabd("Lat: %.4f • Lng: %.4f".format(lat, lng))
    }
}

class ChaiYatra(initial: String = "home") {
    private val stack = mutableListOf(initial)
    fun aage(screen: String) { stack.add(screen) }
    fun peeche(): String {
        if (stack.size > 1) stack.removeAt(stack.lastIndex)
        return abhi()
    }
    fun abhi(): String = stack.last()
    fun gahrai(): Int = stack.size
}

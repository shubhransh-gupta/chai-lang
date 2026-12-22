package dev.chai.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

// ChaiUI Complete Kit (Jetpack Compose Parity — Pure Everyday Hinglish)

@Composable
fun ChaiInput(value: String, placeholder: String = "Likho...", onValueChange: (String) -> Unit) {
    OutlinedTextField(value = value, onValueChange = onValueChange, placeholder = { Text(placeholder) })
}

@Composable
fun ChaiSearch(query: String, placeholder: String = "Khojo...", onQueryChange: (String) -> Unit) {
    OutlinedTextField(value = query, onValueChange = onQueryChange, placeholder = { Text(placeholder) })
}

@Composable
fun ChaiSwitch(label: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Switch(checked = checked, onCheckedChange = onCheckedChange)
        Text(label)
    }
}

@Composable
fun ChaiSlider(value: Float, onValueChange: (Float) -> Unit, range: ClosedFloatingPointRange<Float> = 0f..100f) {
    Slider(value = value, onValueChange = onValueChange, valueRange = range)
}

@Composable
fun ChaiCheck(label: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Checkbox(checked = checked, onCheckedChange = onCheckedChange)
        Text(label)
    }
}

@Composable
fun ChaiStepper(value: Int, onChange: (Int) -> Unit, min: Int = 0, max: Int = 99) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Button(onClick = { if (value > min) onChange(value - 1) }) { Text("-") }
        Text("$value")
        Button(onClick = { if (value < max) onChange(value + 1) }) { Text("+") }
    }
}

@Composable
fun ChaiRating(value: Int, max: Int = 5) {
    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        for (i in 1..max) {
            Text(text = "★", color = if (i <= value) Color(0xFFD4A359) else Color.Gray)
        }
    }
}

@Composable
fun ChaiProgress(progress: Float) {
    LinearProgressIndicator(progress = { progress.coerceIn(0f, 1f) })
}

@Composable
fun ChaiSpinner() {
    CircularProgressIndicator()
}

@Composable
fun ChaiDivider() {
    HorizontalDivider()
}

@Composable
fun ChaiSpacer(size: Dp = 16.dp) {
    Spacer(modifier = Modifier.size(size))
}

@Composable
fun ChaiBadge(text: String) {
    Text(
        text = text,
        color = Color(0xFF140E0A),
        modifier = Modifier
            .clip(RoundedCornerShape(999.dp))
            .background(Color(0xFFD4A359))
            .padding(horizontal = 10.dp, vertical = 4.dp)
    )
}

@Composable
fun ChaiAvatar(initials: String, size: Dp = 40.dp) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier.size(size).clip(CircleShape).background(Color(0xFFE07B39))
    ) {
        Text(initials, color = Color(0xFF140E0A))
    }
}

@Composable
fun ChaiKhaali(title: String = "Kuch nahi mila", subtitle: String = "") {
    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.padding(24.dp)) {
        Text(title, style = MaterialTheme.typography.titleMedium)
        if (subtitle.isNotEmpty()) Text(subtitle)
    }
}

@Composable
fun ChaiStat(label: String, value: String, hint: String = "") {
    ChaiDabba {
        Text(label, style = MaterialTheme.typography.labelSmall)
        Text(value, style = MaterialTheme.typography.headlineMedium)
        if (hint.isNotEmpty()) Text(hint, style = MaterialTheme.typography.bodySmall)
    }
}

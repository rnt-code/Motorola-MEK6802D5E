# Motorola MEK6802D5E

## Placa de evaluación de microcomputadora

La **Motorola MEK6802D5E** es una placa de evaluación y desarrollo de microcomputadoras basada en el microprocesador de 8 bits Motorola MC6802, perteneciente a la familia MC6800.

Diseñada originalmente como una plataforma para evaluar y desarrollar sistemas basados en la familia de microprocesadores MC6800, integra el hardware y el firmware necesarios para desarrollar, ejecutar, depurar y almacenar programas en lenguaje ensamblador.

El sistema incorpora el firmware monitor D5BUG, un teclado hexadecimal, indicadores LED de siete segmentos, memoria RAM, zócalos para expansión de ROM e interfaces para periféricos externos.

### Características principales

- **Microprocesador:** Motorola MC6802.
- **Firmware monitor:** D5BUG.
- **Memoria:** RAM interna, RAM de sistema y posibilidades de expansión de RAM y ROM.
- **Interfaz de usuario:** teclado hexadecimal e indicadores LED de siete segmentos.
- **Interfaz de cassette:** compatible con el estándar Kansas City.
- **Comunicación serie:** interfaz RS-232 mediante un ACIA.
- **Expansión:** bus de sistema de 86 pines para conectar hardware y periféricos externos.
- **Alimentación:** fuente incorporada con transformador externo de 18 VCA.

### Acerca de este proyecto

Este repositorio está dedicado a la documentación, estudio y exploración de la microcomputadora Motorola MEK6802D5E.

El objetivo es preservar y comprender esta plataforma de desarrollo, documentando su arquitectura de hardware, organización de memoria, firmware y funcionamiento.

Se incorporarán progresivamente documentación, fotografías, diagramas esquemáticos, notas técnicas, programas y experiencias de desarrollo.

### Documentación de referencia

La principal referencia técnica es el manual original de Motorola:

*MEK6802D5 Microcomputer Evaluation Board User's Manual*, Second Edition, 1980.

<img width="4104" height="3790" alt="DSC_1727 copia" src="https://github.com/user-attachments/assets/c732336e-7485-4f7b-9b81-9c31c409ab40" />

# Código Fuente del Monitor D5BUG v1.0 (MEK6802D5)

Este repositorio contiene la reconstrucción limpia y auditada del código fuente del programa monitor **Motorola D5BUG v1.0** (ROM de 2 KB, integrado MCM68A316E, mapeado en `$F000–$F7FF`) para la placa de evaluación **MEK6802D5**.

El código fue transcripto del Capítulo 7 del *MEK6802D5 User's Manual* oficial y verificado byte a byte contra el volcado binario original de la ROM (`d5bug.rom`).

## Archivos incluidos en el repositorio

- **`D5bug_gemini.asm` (Transcripción fiel al manual original):**

  Reconstrucción línea por línea del listado impreso de Motorola, con los errores de OCR y de imprenta ya corregidos (la máscara de borrado de displays en `$F03D`, la dirección de salto a la subrutina `PUNCH` en `$F51B` y las etiquetas `UIRQ`/`UIRQV`).

  Este archivo conserva exactamente las etiquetas originales del manual, incluyendo la etiqueta **`BRKLOP`** definida dos veces (una en la subrutina `BKNO` y otra en `FNDBRK`), algo que los ensambladores residentes de Motorola de finales de los años 70 permitían.

- **`D5bug_gemini_2.asm` (Versión lista para ensambladores modernos):**

  Genera exactamente el mismo código máquina que el archivo anterior, pero está adaptado para ensambladores cruzados actuales (como **`as0`** o **`vasm`**) que exigen que todos los nombres de etiquetas globales sean únicos.

  En esta versión, la segunda aparición de la etiqueta `BRKLOP` (dentro de la subrutina `FNDBRK`, junto con su salto `BNE`) fue renombrada a **`BRKLP2`** para evitar errores de símbolo duplicado (*Duplicate Symbol*) durante el ensamblado, sin modificar ni un solo byte del código objeto resultante.

## Ensamblado y verificación bit a bit

### Ensamblado

Para ensamblar `D5bug_gemini_2.asm` en Windows utilizando el ensamblador cruzado `as0.exe` y generar tanto el listado con tabla de referencias cruzadas (`.lst`) como el archivo objeto en formato Motorola S-Record (`.s19`):

**PowerShell**

```powershell
as0.exe D5bug_gemini_2.asm -l cre > D5bug_gemini_2.lst
```

### Conversión a binario y verificación

Para convertir la salida `.s19` en un archivo binario puro de 2048 bytes y comprobar mediante `fc.exe` que coincide exactamente con el volcado original `d5bug.rom`:

**PowerShell**

```powershell
$rom = [byte[]]::new(2048)

Get-Content D5bug_gemini_2.s19 | Where-Object { $_ -match '^S1' } | ForEach-Object {
    $len = [Convert]::ToInt32($_.Substring(2,2), 16) - 3
    $addr = [Convert]::ToInt32($_.Substring(4,4), 16) - 0xF000

    for ($i = 0; $i -lt $len; $i++) {
        $rom[$addr + $i] = [Convert]::ToByte($_.Substring(8 + $i*2, 2), 16)
    }
}

[IO.File]::WriteAllBytes("D5bug_gemini_2.bin", $rom)

fc.exe /b d5bug.rom D5bug_gemini_2.bin
```

Si la comparación no muestra diferencias, ambos archivos binarios son idénticos byte a byte.

---

**Usa el código con precaución.**

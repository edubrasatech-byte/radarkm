# RadarKM Android (Leitor Uber & 99 + Overlay Flutuante)

Módulo nativo em Kotlin para leitura passiva dos cartões de chamada da **Uber Driver** e **99 Motorista** via `AccessibilityService` + janela flutuante Dark OLED (`OverlayService`) + voz `pt-BR`.

## Como gerar o APK na nuvem (sem instalar Android Studio)

1. Faça push deste repositório para o **GitHub**.
2. Acesse a aba **Actions** → **Build RadarKM Android APK** (roda automaticamente ao alterar `android/` ou clicando em **Run workflow**).
3. Ao finalizar (~2 min), baixe o artefato **`radarkm-android-debug`** (`app-debug.apk`).
4. Abra no celular Android, instale e faça a configuração **uma única vez**:
   - Liberar **Janela Flutuante (Overlay)**
   - Ativar **RadarKM Copiloto** em **Acessibilidade**
   - Liberar **GPS**
   - Colar a URL do seu servidor RadarKM no Railway (opcional: funciona também em modo offline local <5ms)

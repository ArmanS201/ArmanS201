<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/header-dark.svg">
  <img alt="Hi, I'm Armand. Big things. Small machines. Apps and AI that run on your Mac and your iPhone." src="assets/header-light.svg" width="100%">
</picture>

Each project is explained simply on **[armans11.ch](https://armans11.ch/)**, with where it stands
and how every number was measured. The short version:

| Project | What it is | One number |
|---|---|---|
| [**LLM engines for Apple silicon**](https://armans11.ch/projects/llm-engines.html) | Metal kernels and patches that run 27B to 35B models at long context on one 64 GB Mac, with output identical to the reference | Qwen 4 35B at 247k tokens: **15 → 56 tok/s** |
| [**Feature Availability**](https://armans11.ch/projects/feature-availability.html) | iPhone and iPad app answering “is this Apple feature available here, in my language, on my device?” ([public beta on TestFlight](https://testflight.apple.com/join/kTJw9xvB), data up to date with the 27.3 releases) | **88 %** recall on held-out questions, 1.5 ms |
| [**AI4iPhone**](https://armans11.ch/projects/ai4iphone.html) | A small model (2B, 1.5 GB) trained to reason and use tools, for an iPhone 16 | Held-out maths and logic: **81 %** (target 80); investigations **76 %**, not there yet |
| [**Trough-VPN**](https://armans11.ch/projects/trough-vpn.html) | An experiment: self-hosted VPN on a Raspberry Pi; the iOS app ranks transports and fails over by itself | **143 Mbit/s** through the tunnel, zero ports opened |
| [**Unported**](https://armans11.ch/projects/unported.html) | Open-source Mac game launcher: Windows games through Apple's Game Porting Toolkit on an engine I build and patch, plus Steam, Switch, GameCube, Wii and retro consoles; macOS 15 or later on Apple silicon ([source](https://github.com/ArmanS201/Unported-Mac), [download](https://github.com/ArmanS201/Unported-Mac/releases/latest)) | **8** Wine patches, each with a test |

**How I work:** success criteria written before starting · always a baseline · faster must not mean different ·
a held-out set for anything tuned · caveats on the page · AI (Claude Code) as a pair programmer, measurements as the proof.

`Swift` `SwiftUI` `Metal` `MLX` `Core ML` `Python` `Go` `WireGuard` `Tor`

<sub>Source code of these projects is private, except [Unported](https://github.com/ArmanS201/Unported-Mac); write-ups and measurements are public.</sub>

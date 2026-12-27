"""Free narration plus per-word timing, in the formats the edit-labs-ai skills read.

    pip install edge-tts
    python voz.py roteiro.txt audio pt-BR-AntonioNeural [+5%]

Writes audio/narracao.mp3 and two timing files:
    palavras.json        {"palavras": [{"palavra", "ini", "fim"}]}   explicador-vox, time-motion, mapa.mjs
    palavras_motion.json [{"w", "t", "e"}]                           motion-vox
The text is sent to Microsoft's online speech service: do not use it for confidential scripts.
"""
import asyncio
import json
import sys
from pathlib import Path

import edge_tts


async def gerar(texto, pasta, voz, ritmo="+0%"):
    pasta = Path(pasta)
    pasta.mkdir(parents=True, exist_ok=True)
    palavras = []
    # the default boundary is per sentence; the edit needs it per word
    com = edge_tts.Communicate(texto, voz, rate=ritmo, boundary="WordBoundary")
    with open(pasta / "narracao.mp3", "wb") as f:
        async for c in com.stream():
            if c["type"] == "audio":
                f.write(c["data"])
            elif c["type"] == "WordBoundary":      # times come in units of 100 ns
                ini = c["offset"] / 1e7
                palavras.append({"palavra": c["text"], "ini": round(ini, 3), "fim": round(ini + c["duration"] / 1e7, 3)})
    if not palavras:
        raise SystemExit("no word timing came back: check the voice name and the text")

    def gravar(nome, dado):
        (pasta / nome).write_text(json.dumps(dado, ensure_ascii=False, indent=1), encoding="utf-8")

    gravar("palavras.json", {"palavras": palavras})
    gravar("palavras_motion.json", [{"w": p["palavra"], "t": p["ini"], "e": p["fim"]} for p in palavras])
    print(f"{len(palavras)} words, {palavras[-1]['fim']:.2f} s -> {pasta}")


if __name__ == "__main__":
    if len(sys.argv) < 4:
        raise SystemExit(__doc__)
    asyncio.run(gerar(Path(sys.argv[1]).read_text(encoding="utf-8"), *sys.argv[2:5]))

# Animated map documentaries with an AI agent: the operating manual

How to repeat the workflow from the LABS video [*Esqueça CLAUDE… Essa IA Cria Qualquer ESTILO de VÍDEO (GRÁTIS)*](https://youtu.be/Ei2Lf3fP_6I), using the [`paullabs/edit-labs-ai`](https://github.com/paullabs/edit-labs-ai) skills, on one project after another.

The working prompts are in Portuguese, because the skills are written in Portuguese and default to it. Each has an English gloss.

**Contents**

1. [The short version](#1-the-short-version)
2. [What the video shows and what the repo contains](#2-what-the-video-shows-and-what-the-repo-contains)
3. [Set up once per computer](#3-set-up-once-per-computer)
4. [Choose the style for each project](#4-choose-the-style-for-each-project)
5. [The standard project folder](#5-the-standard-project-folder)
6. [The production pipeline](#6-the-production-pipeline)
7. [The look: five details and one curve](#7-the-look-five-details-and-one-curve)
8. [Long videos into vertical cuts](#8-long-videos-into-vertical-cuts)
9. [Running many projects](#9-running-many-projects)
10. [Rights and safety](#10-rights-and-safety)
11. [Troubleshooting](#11-troubleshooting)
12. [Templates](#12-templates)
13. [Sources and what was tested](#13-sources-and-what-was-tested)

---

## 1. The short version

The method is one idea: **record the voice first, then let the timing of each word decide when each image arrives.** When the narrator says "Panamá", the camera is already landing on Panama.

For every video:

| # | Phase | Output | Do not continue until |
| --- | --- | --- | --- |
| 0 | Open the project | folder and `brief.md` | the brief has a format, style and language |
| 1 | Idea | one chosen story | it is true and has two sources |
| 2 | Script | `roteiro.md`, 90 words or fewer | every number has a source |
| 3 | Voice | `audio/narracao.mp3` | you have listened to all of it |
| 4 | Word timing | `audio/palavras.json` | names and numbers are spelled correctly |
| 5 | Images | `fotos/` and `CREDITOS.md` | every file has a source and a licence |
| 6 | Key frame | one finished frame | **you approve it** |
| 7 | Scenes | check frames, then video | no frame is cut off, unreadable or static |
| 8 | Sound | mixed audio | the voice is clear on a phone speaker |
| 9 | Caption and credits | final layer | the cut is locked |
| 10 | Quality check and delivery | `entrega/` | the checklist in [12.4](#124-delivery-checklist) passes |

Phase 6 saves the most work. A wrong style costs one frame there and the whole video later.

---

## 2. What the video shows and what the repo contains

They overlap, but they are not the same thing. Installing the skill will not, by itself, reproduce the maps in the video.

| Topic | In the video | In the repo (v2.2.0) | What to do |
| --- | --- | --- | --- |
| Agent | OpenCode with a free DeepSeek model | Claude Code and Codex | Both routes are in [section 3](#3-set-up-once-per-computer) |
| Maps | Zooming web maps; the description credits MapLibre, OpenFreeMap, NASA and Sentinel-2 | No MapLibre code. A cut-paper map drawn from coarse country outlines | Use [`kit/mapa.mjs`](../kit/mapa.mjs) for zooming maps and the repo's `cena_mapa.py` for paper maps |
| Voice | edge-tts or Voicebox | Neither. It expects your recording or a voice generator | Use [`kit/voz.py`](../kit/voz.py) |
| Paper, cutouts, sound effects | Shown as five details | Well covered: this is what the repo does best | Use the skills |
| Podcast cuts | Barely mentioned | A full seven-task workflow | See [section 8](#8-long-videos-into-vertical-cuts) |

The two `kit/` files were written for this manual to fill those gaps. They are not part of the `edit-labs-ai` repo.

The repo's outlines are Natural Earth 1:110m. That is fine for a country or a continent. Panama is only 52 points, so do not zoom to a canal or a city on them. For close-ups, pin a real satellite image to the map ([phase 7](#phase-7-scenes)).

---

## 3. Set up once per computer

### 3.1 Programs

You need ffmpeg, yt-dlp, deno and **Python 3.10, 3.11 or 3.12**. Python 3.13 will not work, because the repo pins numpy 2.0.2.

| System | Command |
| --- | --- |
| macOS | `brew install ffmpeg yt-dlp deno python@3.12` |
| Windows | `winget install Git.Git Python.Python.3.12 Gyan.FFmpeg yt-dlp.yt-dlp DenoLand.Deno` |
| Linux | `sudo apt install ffmpeg python3.12 python3.12-venv`, then `pipx install yt-dlp`, then install deno |

On Windows the commands run inside Git Bash. The author says Windows has not been tested on a real machine.

For the kit, also install Node.js, then:

```bash
pip install edge-tts
```

### 3.2 Route A: Claude Code (the route the repo supports)

```text
/plugin marketplace add paullabs/edit-labs-ai
/plugin install edit-labs-ai@edit-labs-ai
```

1. Choose **user** scope, so the plugin works in every project folder and not only one.
2. Restart Claude Code.
3. Say: **"roda o editlabs-setup --colagem"** (run the setup, including the collage engine).

| Setup option | Adds | Size |
| --- | --- | --- |
| `--colagem` | the paper-collage engine | |
| `--recorte` | local background removal | about 400 MB |
| `--baixar-whisper` | the transcription model, in advance | about 1.6 GB |
| `--refazer` | rebuilds a broken environment | |

Codex uses the same names: `codex plugin marketplace add paullabs/edit-labs-ai`, then `codex plugin add edit-labs-ai@edit-labs-ai`.

### 3.3 Route B: OpenCode with the free model (the route in the video)

**Do steps 2 and 3 before asking the agent to install anything.** The video says to read each permission request and approve it. By default, OpenCode's Build agent runs shell commands without asking, so those requests may never appear.

1. Install OpenCode **v2**, from [opencode.ai/download](https://opencode.ai/download) or with `npm install -g @opencode/cli`.
2. Clone the whole repo to one permanent place and pin the version this manual describes:

   ```bash
   git clone https://github.com/paullabs/edit-labs-ai ~/tools/edit-labs-ai
   git -C ~/tools/edit-labs-ai checkout 84b6129
   export PATH="$HOME/tools/edit-labs-ai/plugins/edit-labs-ai/bin:$PATH"   # also add to your shell profile
   ```

   Do not copy only the `skills` folder. The skills need `REGRAS.md`, `motor/`, `bin/` and `referencias/` beside it.
3. Put this in `~/.config/opencode/opencode.jsonc`:

   ```jsonc
   {
     "$schema": "https://opencode.ai/config.json",
     "skills": ["~/tools/edit-labs-ai/plugins/edit-labs-ai/skills"],
     "permissions": [
       { "action": "shell", "resource": "*", "effect": "ask" },
       { "action": "external_directory", "resource": "*", "effect": "ask" },
       { "action": "shell", "resource": "git push *", "effect": "deny" }
     ]
   }
   ```

   The last matching rule wins. When you want to publish to GitHub, remove the `git push` line or push yourself.
4. Open a project folder, select **Build** mode (Plan mode only plans), and pick **DeepSeek V4.1 Flash … Free**. A paid model with almost the same name sits next to it, so look for the word *Free*.
5. Ask it to prepare the computer:

   > Usa a skill @edit-labs-ai. Confere se o meu computador tem tudo o que ela precisa, me mostra o que falta e só instala depois do meu "pode".
   >
   > *(Use the skill, check that my computer has everything, show me what is missing, and install only after my "go".)*
   When it asks, the command to approve is `editlabs-setup --colagem`.
6. **Start a new session** before the first video, so that it begins by reading the skill.

What to expect on this route:

- **The free model is temporary and limited.** OpenCode's documentation says it is free "for a limited time". The daily limit is not published. The video says no account is needed; other guides disagree.
- **Privacy depends on the model.** The documentation says this DeepSeek model keeps no data and does not train on it. Other free models, including Big Pickle (the default seen in the video), may keep or use your data. Check the picker before pasting client material.
- **The repo's helper agents are not registered in OpenCode.** Ask it to do those roles one after another. The `di diretor` and `di leigo` commands need the `claude` program; without it, skip them.

### 3.4 Test the installation

```bash
editlabs-verificar
clpy ~/tools/edit-labs-ai/plugins/edit-labs-ai/skills/colagem-camadas/exemplos/teste_rapido.py
```

The second command draws three test frames without downloading any assets. In Claude Code, ask: *"roda o teste_rapido da colagem-camadas"*. If the frames appear, the engine works.

For the map helper, copy this repository's `kit` folder into your channel folder ([section 5](#5-the-standard-project-folder)) and run this once inside it:

```bash
npm install maplibre-gl@5 playwright && npx playwright install chromium
```

Keep the `@5`. Version 6 changed how it is packaged and does not load in this script.

---

## 4. Choose the style for each project

Start with the row that matches what you have. Use **one main style and at most one supporting style** per video.

| You have | You want | Use |
| --- | --- | --- |
| A story about places | Camera flying between places, in time with the voice | `kit/mapa.mjs` |
| A story about places | A cut-paper map with pins and distances | `colagem-camadas`, `cena_mapa.py` |
| A story with an old map or engraving | A route drawn on the antique map | `colagem-historia`, `reel_rota.py` |
| A "why does this happen?" question | 30 to 60 second narrated explainer | `explicador-vox` |
| A biography or the origin of a product | Narrated archive documentary | `motion-arquivo` |
| A historical curiosity | Short collage without a voice | `colagem-historia` |
| Something with an inside | Layers that lift away | `colagem-camadas` |
| A long podcast, live or interview | Vertical clips | `corte-viral`, then `motion-vox` |
| Raw footage of you talking | A finished master | `decupagem-inteligente` |

If you are unsure, say *"usa a skill edit-labs-ai"* and describe the video. It asks at most three questions and picks one. `time-motion` also exists, but its final assembly needs an invideo connection.

**The video's three map formats**

| Format | Structure | Example in the video |
| --- | --- | --- |
| **Caminho** (path) | something leaves A and must reach B | an arrow from the UK to Zanzibar |
| **Informação** (information) | one area lights up with one number | Brazil, "quase metade" (almost half) |
| **História real** (true story) | an event unfolds across the map | D-Day arrows across the Channel |

---

## 5. The standard project folder

Use the same folder for every video, so the agent, the prompts and the checks never change.

```text
canal/                              one per channel or client
├── SERIE.md                        defaults and register of videos (template 12.5)
├── kit/                            voz.py, mapa.mjs, node_modules
└── 2026-12-canal-do-panama/        one per video: year-month-subject
    ├── brief.md                    phase 0
    ├── roteiro.md                  phase 2: script, sources
    ├── roteiro.txt                 phase 3: spoken words only
    ├── audio/                      phases 3 and 4: narration and word timing
    ├── fotos/                      phase 5: original images, never edited
    ├── CREDITOS.md                 phase 5: source and licence of every file
    ├── mapa.json                   phase 7: camera and labels
    ├── previa/                     phases 6 and 7: frames and drafts
    ├── entrega/v1/                 phase 10: finished files, one folder per version
    └── _removidos/                 discarded material; nothing is deleted
```

Create one:

```bash
P=2026-12-canal-do-panama
mkdir -p $P/{audio,fotos,previa,entrega/v1,_removidos} && touch $P/{brief.md,roteiro.md,roteiro.txt,CREDITOS.md}
```

Some skills build their own folders. `motion-arquivo` and `corte-viral` do. Let them, inside the project folder.

---

## 6. The production pipeline

Commands assume you are inside the project folder and the kit is in `../kit`.

### Phase 0: open the project

Fill in `brief.md` from [template 12.1](#121-briefmd), then start the session with:

> Leia o brief.md e o ../SERIE.md. Use a skill edit-labs-ai. Trabalhe só nesta pasta. Pare em cada portão, me mostre o resultado e espere o meu "aprovado". Não baixe nada e não gaste crédito sem o meu "pode".
>
> *(Read the brief and series file. Use the skill. Work only in this folder. Stop at each gate, show me the result and wait for approval. Download nothing and spend nothing without my "go".)*

### Phase 1: idea

> Me dê 10 histórias reais que funcionem num mapa animado, no estilo documentário.
>
> *(Give me 10 true stories that would work on an animated map, documentary style.)*

To learn from videos you admire:

> Instala o yt-dlp e baixa a transcrição destes vídeos: (cole os links). Leia as transcrições, entenda a anatomia dessas histórias e me explique a estrutura, sem copiar o texto.
>
> *(Install yt-dlp, download these transcripts, and explain the structure of the stories without copying the text.)*

**Pass when** you can say the story in one sentence, it needs a map, and you have found two sources, or one primary source. AI models invent convincing "true stories", so open the sources yourself.

### Phase 2: script

The formula is **contradiction → question → short development → final question**, in 90 words or fewer.

> Escreva uma história real em até 90 palavras. Comece com uma contradição, levante um questionamento no meio, escreva um breve desenvolvimento e finalize com uma pergunta.
>
> *(Write a true story in up to 90 words. Open with a contradiction, raise a question in the middle, develop it briefly and end with a question.)*

Then add the repo's stricter rules:

> Agora me dê 5 opções de primeira frase, com até 14 palavras cada, cada uma com um caso real e absurdo. Liste a fonte de cada número.
>
> *(Give me 5 first lines of up to 14 words, each with a real and absurd case. List the source of every number.)*

The video's example follows the formula. The Panama Canal joins two oceans, but in 2023 it ran short of water. How does a canal between two seas run dry? Each ship uses about 200 million litres of fresh water. Those figures are the video's, so check them before you publish them.

**Pass when** you have read it aloud without stumbling and every number has a source. Copy only the spoken words into `roteiro.txt`.

### Phase 3: voice

**Your own recording** suits a channel with a personal identity. Save it as `audio/narracao.wav`.

**Free synthetic voice:**

```bash
edge-tts --list-voices | grep pt-BR
python ../kit/voz.py roteiro.txt audio pt-BR-AntonioNeural +5%
```

The last value is the speed and can be omitted. The text goes to Microsoft's online service, so do not use it for confidential scripts.

**Local voice:** [Voicebox](https://voicebox.sh) runs on your computer and needs a stronger machine. Its voice models have separate licences, and at least one, OmniVoice, forbids commercial use.

Try three voices on the first sentence, choose one, and record it in `SERIE.md` so that every episode sounds the same.

**Pass when** you have listened to the whole narration and every name is pronounced correctly. If one is wrong, spell it phonetically in `roteiro.txt` and generate it again. **From here on, changing the script means repeating phases 3 and 4.**

### Phase 4: word timing

`voz.py` has already written it. For your own recording, transcribe the audio:

```bash
mvpy <plugin>/skills/motion-arquivo/ferramentas/transcrever.py audio/narracao.wav transcricao.json pt
```

`<plugin>` means the `plugins/edit-labs-ai` folder. In Claude Code, just ask the agent to run it.

The skills use three different timing formats. If one says it cannot read the file, this is why:

| Format | Used by |
| --- | --- |
| `{"palavras": [{"palavra", "ini", "fim"}]}` | `explicador-vox`, `time-motion`, `kit/mapa.mjs` |
| `[{"w", "t", "e"}]` | `motion-vox` |
| `{"idioma", "palavras": [{"w", "t", "e"}]}` | `motion-arquivo` |

`voz.py` writes the first as `palavras.json` and the second as `palavras_motion.json`. For the third, use `transcrever.py`.

**Pass when** names and numbers in the file are right. Correct the text, never the times.

### Phase 5: images

> Procura no Earth Observatory da NASA e no archive.org imagens reais do Canal do Panamá. Antes de baixar, me mostra uma lista com título, data, autor, licença e link. Só baixa na pasta fotos o que eu aprovar, e registra tudo no CREDITOS.md.
>
> *(Search NASA Earth Observatory and archive.org for real images of the Panama Canal. Before downloading, list title, date, author, licence and link. Download only what I approve, and record it in CREDITOS.md.)*

This is the video's prompt with an approval step added. The repo's search tool also lists results without downloading them:

```bash
mvpy <plugin>/skills/motion-arquivo/ferramentas/buscar_assets.py nasa "panama canal" --n 10
mvpy <plugin>/skills/motion-arquivo/ferramentas/buscar_assets.py commons "Panama Canal 1913" --n 10
```

Choose images at least 600 px wide at the size they will appear.

**Pass when** every file in `fotos/` has a line in `CREDITOS.md`. No licence means it is not used. See [section 10](#10-rights-and-safety).

### Phase 6: key frame

> Faz um único quadro-chave no estilo final, com imagem, texto e papel já no lugar. Me mostra e espera o meu "aprovado". Não faça o vídeo ainda.
>
> *(Make one key frame in the final style, with image, text and paper in place. Show me and wait. Do not make the video yet.)*

Check it at phone size against these numbers from the repo's rules:

- 1080 × 1920. Keep everything important between x 80 and 960, and y 260 and 1420, clear of the app's buttons.
- The main object is at least 600 px.
- At most one label and one number.
- No text smaller than 50 px.

To set a style for the first time, copy `referencias/modelo/BRIEF_DE_ESTILO_modelo.md` from the plugin and choose a sheet from `referencias/fichas-de-estilo/`. Reuse it for the whole series.

**Pass when** you have said "aprovado" yourself.

### Phase 7: scenes

First, make the edit list from the timing:

> Leia audio/palavras.json e monte a lista de cenas: tempo, frase, o que aparece, movimento de câmera e som. A imagem chega 0,18 s antes da palavra. Nenhum plano fica parado mais de 2 segundos.
>
> *(Read the word timing and build the scene list: time, phrase, what appears, camera move and sound. Each image arrives 0.18 s before its word. No shot stays still for more than 2 seconds.)*

**Route 1: zooming map.** Copy `kit/mapa.exemplo.json` to `mapa.json`. Copy the country outlines from the plugin:

```bash
cp <plugin>/skills/colagem-camadas/exemplos/dados/mapa/ne_110m_admin_0_countries.geojson paises.geojson
```

Moments in `mapa.json` are **words from the narration**, so the camera follows the voice:

```json
{ "quando": "Panamá", "centro": [-80, 8.6], "zoom": 5.4, "viagem": 1.4 }
```

| Field | Meaning |
| --- | --- |
| `quando` | a word, or a time in seconds. `"Panamá#1"` is the *second* time it is said |
| `centro`, `ponto` | longitude first, then latitude |
| `zoom` | about 2 for a continent, 5 for a country |
| `viagem` | length of the camera move, in seconds; it finishes as the word starts |
| `destaques` | countries to colour, with their English names |
| `rotas` | a line that draws itself between two moments, `de` and `ate` |
| `imagens` | a picture pinned by its corners: `{"arquivo": "fotos/canal.jpg", "cantos": [NW, NE, SE, SW]}` |
| `estilo` | optional MapLibre style address, for a detailed street or terrain map |
| `credito` | the map credit shown at the bottom |

Run it from the `kit` folder, where MapLibre is installed. In my test, 8 seconds of video took about 30 seconds to make. Look at a few moments first, then make the video:

```bash
cd ../kit
node mapa.mjs ../2026-12-canal-do-panama/mapa.json ../2026-12-canal-do-panama/previa/mapa.mp4 --quadros 0,1.7,4.2
node mapa.mjs ../2026-12-canal-do-panama/mapa.json ../2026-12-canal-do-panama/previa/mapa.mp4
```

The result is a 1080 × 1920 map with the narration. It has no paper texture, cutouts, sound effects or captions. Add them with:

> Usa previa/mapa.mp4 como fundo. Coloca por cima os recortes da pasta fotos no estilo do brief, nos tempos da lista de cenas. Me mostra os quadros de conferência antes de renderizar.
>
> *(Use the map video as the background. Place the cutouts over it in the brief's style, at the scene list's times. Show me check frames before rendering.)*

**Route 2: paper map.** Copy the example with the three things it depends on. The script fails if copied alone.

```bash
E=<plugin>/skills/colagem-camadas/exemplos
mkdir -p ferramentas/dados
cp $E/cena_mapa.py $E/mapa_papel.py $E/_caminhos.py ferramentas/
cp -r $E/dados/mapa ferramentas/dados/
```

In `ferramentas/cena_mapa.py`, change `LUGARES` (name, longitude, latitude) and the country name in `Pais(...)`. Then:

```bash
clpy ferramentas/cena_mapa.py            # check frames
clpy ferramentas/cena_mapa.py --video    # silent video
clpy ferramentas/cena_mapa.py --som      # with music and effects
```

Results go to `colagem-trabalho/previa/`. The original example has no narration, so ask the agent to retime its beats to your `palavras.json`.

**Route 3: route on an antique map.** Copy `<plugin>/skills/colagem-historia/modelos/reel_rota.py` to `ferramentas/reel.py`, put your map in `pecas/`, and change only the block marked "1. O QUE TROCAR". This model is built for about 22 seconds without a voice. Check with `--quadros` and `--margens`, then use `--video` and `--som`.

**Route 4: archive documentary.** Say *"usa a skill motion-arquivo com audio/narracao.mp3"* and follow its phases 0 to 5.

**Pass when** you have looked at one frame every 1.5 seconds and, for each, a stranger would understand it, nothing is cut off, and something is happening.

### Phase 8: sound

| Element | Level |
| --- | --- |
| Voice | −16 LUFS |
| Music | about 18 dB below the voice |
| Effects | 15 to 19 dB below the voice, one per action |
| Final mix | −14 LUFS, peaks no higher than −1.2 dBTP |
| Final mix with no voice | −20 LUFS |

> Monta o som: voz em −16 LUFS, trilha 18 dB abaixo, um efeito por ação, de 15 a 19 dB abaixo da voz. Entrega em −14 LUFS, pico até −1,2 dBTP. Me mostra a medição.
>
> *(Mix the sound to these levels and show me the measurement.)*

**Pass when** every word is clear on a phone speaker.

### Phase 9: caption and credits

Do this **last**. A caption made before the final cut has to be made again.

> O corte está fechado. Agora faz a legenda a partir de audio/palavras.json, corrigindo nomes e números, e a tela de créditos a partir do CREDITOS.md.
>
> *(The cut is locked. Make the caption from the word timing, correcting names and numbers, and the credits from CREDITOS.md.)*

### Phase 10: check and deliver

Run the [delivery checklist](#124-delivery-checklist), save to `entrega/v1/`, and add the video to `SERIE.md`. A later change goes in `v2`; never overwrite a delivered file.

---

## 7. The look: five details and one curve

| Detail in the video | How to make it | Where it is in the repo |
| --- | --- | --- |
| **1. Papel**: crumpled paper | texture and soft shadow under every piece | `motor/colagem`, `pecas.py` |
| **2. Foto**: black-and-white cutout with a white scissor edge | remove the background, then add the border | `clpy recorte.py` (needs `--recorte`) |
| **3. Marca-texto**: yellow highlighter | sweeps over the key word as it is spoken | `motion-vox`, `motion-arquivo` |
| **4. Movimento**: paper moves in steps | 28 fps video, 14 drawings per second | built into the collage engine and `mapa.mjs` |
| **5. Som**: small paper and pen sounds | one effect per action | `motion-vox/sfx` and the style's sound script |

One prompt for all five:

> Aplica os cinco detalhes: papel amassado com sombra, fotos em preto e branco com borda branca de tesoura, marca-texto amarelo na palavra importante na hora em que ela é falada, papel a 14 desenhos por segundo num vídeo de 28 fps, e um efeito sonoro por ação.

**The curve.** The video uses [`cubic-bezier(.82,0,.3,1)`](https://cubic-bezier.com/#.82,0,.3,1): a slow start, a fast middle and a soft landing. Use it for camera moves between places. `mapa.mjs` already does. The repo's engine has only its own named curves, so for a Python scene give the agent this function:

```python
def bezier(t, x1=.82, y1=0.0, x2=.3, y2=1.0):
    """cubic-bezier(.82,0,.3,1): share of time (0-1) -> share of movement (0-1)"""
    b = lambda s, a, c: 3 * (1 - s) ** 2 * s * a + 3 * (1 - s) * s * s * c + s ** 3
    t = min(max(t, 0.0), 1.0)
    lo, hi = 0.0, 1.0
    for _ in range(40):                       # find s where x(s) = t
        s = (lo + hi) / 2
        lo, hi = (s, hi) if b(s, x1, x2) < t else (lo, s)
    return b((lo + hi) / 2, y1, y2)
```

---

## 8. Long videos into vertical cuts

For a podcast, live or interview, say: *"usa a skill edit-labs-ai para fazer cortes deste vídeo"* and give the link. Seven tasks follow:

| Task | What happens | You |
| --- | --- | --- |
| 1. Download | video, captions and details go to `00_fonte/` | |
| 2. Moments | a list of candidate clips with times and quotes | **choose** |
| 3. Cut | horizontal previews | **approve** |
| 4. Vertical | 9:16, following the person who is speaking | |
| 5. Motion | graphics over the clip | **approve the boards and any cost** |
| 6. B-roll | extra images | **approve the images and any cost** |
| 7. Close | caption, credits, final check | **watch and publish** |

- **The skill does not filter for legal or reputational risk.** It says so in its rules, and leaves publishing to you. Check consent and context yourself.
- **Use only videos you own or have permission to cut.**
- For a long narrated documentary, repeat the section 6 pipeline chapter by chapter, with 60 to 90 seconds in each, then join them.

---

## 9. Running many projects

**Set the defaults once.** Put the voice, style sheet, colours, fonts, levels and language in `SERIE.md`. Every session begins by reading it, so nobody answers the same questions twice.

**Batch by phase.** Changing phases costs more attention than changing stories.

| Session | For five videos |
| --- | --- |
| A | ideas, sources and scripts |
| B | voices and word timing |
| C | image lists, licences and downloads |
| D | five key frames, approved together |
| E | scenes and sound |
| F | captions, checks and delivery |

Use one conversation per video in sessions D to F, so that styles and facts do not mix.

**Plan for the free model's daily limit.** Files stay in the folder when you reach it. End each phase by asking the agent to write where it stopped in `brief.md`. The next session, or a different model, can continue from there. Rendering runs on your computer and does not use the limit.

**Improve the system, not only the video.** When something goes wrong, add one line to the table in `SERIE.md`: cause, rule, how to check. After three videos those lines are your house standard.

**Turn it into your own skill** once three videos have gone through without a new rule. This is step 7 of the video:

> Transforme o processo deste projeto numa skill minha: o SERIE.md, os modelos, a ordem das fases, os portões e os erros que já corrigimos. Não copie código do edit-labs-ai; só diga como chamar. Suba para o meu GitHub, num repositório privado.
>
> *(Turn this project's process into my own skill: series file, templates, phases, gates and corrected mistakes. Do not copy code from edit-labs-ai; only say how to call it. Push it to a private repository.)*

The repo has no licence file, so nothing gives you permission to redistribute its code. Keep yours private and pointing to the original, or ask the author.

**Update between series, not during one.** In Claude Code use `/plugin update edit-labs-ai@edit-labs-ai`. In OpenCode, `git pull` in the clone. Then repeat the test in [3.4](#34-test-the-installation) and remake one old key frame to compare.

---

## 10. Rights and safety

### Images, maps and voices

| Source | Rule |
| --- | --- |
| NASA | [Generally free to use](https://www.nasa.gov/nasa-brand-center/images-and-media/), including commercially, unless a copyright is shown. Credit NASA and do not imply that it endorses you. Some images belong to third parties |
| archive.org | It [does not guarantee the copyright status](https://help.archive.org/help/rights/) of its items. Check each one |
| Wikimedia Commons | Follow the licence on each file's page. Avoid NC (non-commercial) and ND (no changes) |
| Natural Earth | Public domain |
| OpenStreetMap, OpenFreeMap | Keep "© OpenStreetMap contributors" and "© OpenMapTiles" visible |
| Sentinel-2 cloudless (EOX) | Credit EOX. The video used the 2016 edition, which is CC BY 4.0 |
| edge-tts | An unofficial route to a Microsoft service. I found no statement on commercial use, so check before using it for a client |

- **Never generate the face of a real person.** Use a licensed photograph or none.
- Rebuild the *structure* of a video you admire. Do not copy its text, footage or identity.
- YouTube and other platforms have rules on synthetic content. Check them for realistic scenes.

### Skills and agents

A skill is a set of instructions and programs that runs with your permissions. Before installing any:

1. Read the `SKILL.md` and look through the scripts. Popularity is a weak signal. The video itself warns that malicious skills have reached "most downloaded" lists.
2. Ask the agent: *"Leia este repositório sem executar nada e me diga o que ele instala, apaga, envia e baixa."* (Read this without running it and tell me what it installs, deletes, sends and downloads.)
3. Pin the version.
4. Keep passwords, client files and API keys out of the project folder.

I searched this repo's code (commit `84b6129`) for risky patterns. It has no hooks or external servers. Its Python code contacts only image libraries (Wikimedia, Openverse, NASA, Smithsonian) and GitHub, and it deletes only its own environments and temporary files. Setup installs Python packages. That was a search, not a full security audit.

---

## 11. Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| "O motor de colagem ainda não foi preparado" | Run `editlabs-setup --colagem` |
| Setup fails on numpy | Python 3.13 is being used. Install 3.12, then run setup with `--refazer` |
| Skill missing in another folder | It was installed for one project. Reinstall in user scope |
| OpenCode cannot find the skill | Check the `skills` path and open a new session. Mention `@edit-labs-ai` |
| OpenCode never asks permission | The rules in [3.3](#33-route-b-opencode-with-the-free-model-the-route-in-the-video) are missing, or in v1 format (`permission`, `bash`) |
| The agent plans but creates nothing | It is in Plan mode. Switch to Build |
| Model stops or refuses | Daily limit. Continue tomorrow or change model; your files are safe |
| "word not found in the narration" | The word in `mapa.json` is not in `palavras.json`. Copy it exactly, with its accents |
| Map is blank or in the wrong place | Longitude and latitude are swapped. Longitude comes first |
| A country is not highlighted | Use its English name as in the outlines file, such as `Brazil` |
| Coastline looks jagged | You are too close for these outlines. Pin a satellite image or set `estilo` |
| `maplibre-gl.js` not found | Version 6 was installed. Run `npm install maplibre-gl@5` |
| Images arrive late | The timing came from the script. Rebuild it from the final audio |
| Wrong transcription of an English video | `motion-vox`, `decupagem-inteligente` and `corte-viral` assume Portuguese. The first two have it fixed in the code. Use `motion-arquivo`'s `transcrever.py` with `en` |
| yt-dlp fails | Update it first; YouTube changes often |
| Render is slow | A weak computer only takes longer. Check single frames before rendering all of them |

---

## 12. Templates

### 12.1 `brief.md`

```markdown
# <Video title>
- Question the video answers:
- Map format: caminho | informação | história real
- Style: <main> + <supporting, optional>
- Route: mapa.mjs | cena_mapa.py | reel_rota.py | motion-arquivo | explicador-vox
- Length and format: 45 s, 1080x1920
- Language of voice / of screen text:
- Budget: downloads yes/no; generation credits: 0
- Publishes on:            Date:

## Status
- [ ] 1 idea  [ ] 2 script  [ ] 3 voice  [ ] 4 timing  [ ] 5 images
- [ ] 6 KEY FRAME APPROVED  [ ] 7 scenes  [ ] 8 sound  [ ] 9 caption  [ ] 10 delivered
- Stopped at / next step:
```

### 12.2 `roteiro.md`

```markdown
# Script (max. 90 words)
1. CONTRADICTION (max. 14 words):
2. QUESTION:
3. DEVELOPMENT:
4. FINAL QUESTION:

Words: __

| Fact or number | Source 1 | Source 2 | Checked on |
| --- | --- | --- | --- |

| Time | Phrase | On screen | Camera | Sound |
| --- | --- | --- | --- | --- |
```

### 12.3 `CREDITOS.md`

```markdown
| File | Title and date | Author | Page link | Licence | Changes made | Credit line |
| --- | --- | --- | --- | --- | --- | --- |
```

### 12.4 Delivery checklist

```markdown
Content
- [ ] First 3 seconds hold attention with the sound off
- [ ] Every number matches its source; names are spelled correctly
- [ ] No generated face of a real person

Picture
- [ ] Important content inside x 80-960, y 260-1420
- [ ] No text under 50 px; at most one label and one number per shot
- [ ] No shot static for more than 2 s
- [ ] One frame every 1.5 s reviewed: nothing cut off, no holes or ragged cutouts

Sound
- [ ] Image arrives with its word, or slightly before
- [ ] -14 LUFS (with voice), peak no higher than -1.2 dBTP
- [ ] Every word clear on a phone speaker

Rights
- [ ] Every image, map, track and voice is in CREDITOS.md
- [ ] Required credits are visible in the video or description

File
- [ ] 1080x1920, plays to the end, sound in sync
- [ ] Watched once, in full, on a phone
```

### 12.5 `SERIE.md`

```markdown
# <Channel or series>
- Voice: pt-BR-AntonioNeural, +5%
- Style sheet:                 Brief: ../estilo/BRIEF.md
- Colours: sea / land / highlight / route
- Fonts:
- edit-labs-ai version: 84b6129 (v2.2.0)
- Agent and model:

| Folder | Title | Phase | Published | Link | Views at 7 days | Lesson |
| --- | --- | --- | --- | --- | --- | --- |

| Mistake (cause) | Rule | How to check |
| --- | --- | --- |
```

---

## 13. Sources and what was tested

**Video chapters:** [install OpenCode 0:28](https://youtu.be/Ei2Lf3fP_6I?t=28) · [free model 1:34](https://youtu.be/Ei2Lf3fP_6I?t=94) · [the skill 2:51](https://youtu.be/Ei2Lf3fP_6I?t=171) · [story 3:55](https://youtu.be/Ei2Lf3fP_6I?t=235) · [voice 5:54](https://youtu.be/Ei2Lf3fP_6I?t=354) · [documentary look 7:02](https://youtu.be/Ei2Lf3fP_6I?t=422) · [safe skills 8:37](https://youtu.be/Ei2Lf3fP_6I?t=517) · [smooth movement 9:20](https://youtu.be/Ei2Lf3fP_6I?t=560) · [long videos 9:43](https://youtu.be/Ei2Lf3fP_6I?t=583) · [save your style 10:27](https://youtu.be/Ei2Lf3fP_6I?t=627)

**Versions:** `edit-labs-ai` v2.2.0, commit `84b6129`. OpenCode v2.6.7, read from its GitHub documentation. December 2026.

| Item | Status |
| --- | --- |
| The video | Full automatic transcript and description read. Picture seen as small preview frames, one every 5 seconds. Audio not heard |
| `edit-labs-ai` commands and rules | Read in the source code. **Not installed or run** |
| OpenCode setup in 3.3 | Built from its documentation. **Not run** |
| `kit/mapa.mjs` | Run on Linux: camera, labels, route, pinned image, credit and MP4 with audio all worked. The `estilo` option was **not** tested, because map servers were unreachable |
| `kit/voz.py` | Tested with simulated speech data. **Not** tested against the live service, and the voice name was not confirmed. Run `edge-tts --list-voices` first |
| `bezier` function | Run: starts at 0, ends at 1, never goes backwards |
| NASA and archive.org terms | Taken from search results. Open the linked pages before commercial use |

**For your first project,** make one 20-second video with a single camera move and take it through all ten phases. It will show up any problem on your computer before a real deadline does.

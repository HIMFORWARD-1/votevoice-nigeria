# Voice clips

Every card with a Listen button on Before election day, Election day, Rights and Extra support has a recorded clip key. English and Pidgin use the phone's voice.

| Card id | Page | Igbo | Hausa | Yoruba | ASR CER (Ha / Yo) |
|---|---|---|---|---|---|
| reg-who | Before election day | ig-1.mp3 (recorded) | ha-1.mp3 (her recording) | yo-1.mp3 (generated) | – / 6.9% |
| reg-where | Before election day | ig-2.mp3 (recorded) | ha-2.mp3 (her recording) | yo-2.mp3 (generated) | – / 6.9% |
| reg-bring | Before election day | ig-3.mp3 (recorded) | ha-5.mp3 (her recording) | yo-3.mp3 (generated) | – / 9.4% |
| pvc-collect | Before election day | ig-4.mp3 (recorded) | ha-6.mp3 (her recording) | yo-4.mp3 (generated) | – / 4.4% |
| pvc-lost | Before election day | **missing – to record** | ha-9.mp3 (generated) | yo-5.mp3 (generated) | 7.1% / 6.6% |
| pvc-vote | Before election day | **missing – to record** | ha-10.mp3 (generated) | yo-6.mp3 (generated) | 8.5% / 9.8% |
| transfer | Before election day | **missing – to record** | ha-11.mp3 (generated) | yo-7.mp3 (generated) | 9.0% / 5.9% |
| unit | Election day | **missing – to record** | ha-12.mp3 (generated) | yo-8.mp3 (generated) | 4.7% / 3.7% |
| hours | Election day | **missing – to record** | ha-13.mp3 (generated) | yo-9.mp3 (generated) | 3.7% / 6.8% |
| steps | Election day | ig-5.mp3 (recorded) | ha-3.mp3 (her recording) | yo-10.mp3 (generated) | – / 4.2% |
| bvas | Election day | **missing – to record** | ha-14.mp3 (generated) | yo-11.mp3 (generated) | 6.8% / 4.6% |
| secret | Election day and Rights | ig-6.mp3 (recorded) | ha-7.mp3 (her recording) | yo-12.mp3 (generated) | – / 8.5% |
| weather | Election day | **missing – to record** | ha-15.mp3 (generated) | yo-13.mp3 (generated) | 5.0% / 2.9% |
| force | Rights | **missing – to record** | ha-16.mp3 (generated) | yo-14.mp3 (generated) | 7.9% / 4.1% |
| assist | Rights | **missing – to record** | ha-17.mp3 (generated) | yo-15.mp3 (generated) | 6.5% / 6.0% |
| women | Rights | **missing – to record** | ha-18.mp3 (generated) | yo-16.mp3 (generated) | 6.5% / 2.9% |
| observers | Rights | **missing – to record** | ha-19.mp3 (generated) | yo-17.mp3 (generated) | 1.5% / 2.9% |
| report | Rights | **missing – to record** | ha-20.mp3 (generated) | yo-18.mp3 (generated) | 7.6% / 4.3% |
| older | Extra support | ig-7.mp3 (recorded) | ha-8.mp3 (her recording) | yo-19.mp3 (generated) | – / 4.2% |
| see | Extra support | **missing – to record** | ha-4.mp3 (her recording) | yo-20.mp3 (generated) | – / 7.5% |
| read | Extra support | **missing – to record** | ha-21.mp3 (generated) | yo-21.mp3 (generated) | 7.4% / 4.8% |
| walk | Extra support | **missing – to record** | ha-22.mp3 (generated) | yo-22.mp3 (generated) | 5.8% / 7.5% |

## How the generated clips were made
- **Yoruba (male voice):** Meta MMS-TTS `facebook/mms-tts-yor` (VITS, reads tone marks), speaking rate 0.92. Licence CC BY-NC 4.0.
- **Hausa (female voice):** Murya multi-speaker Hausa Piper/VITS model `adab-tech/murya-piper-hausa-tts`, speaker F4, ONNX on CPU. Licence CC BY-NC-SA 4.0. YarnGPT2 was tried first but its Hausa female voice dropped words and cut sentences short (character error about 20–90%), so it was not used.
- Text is the app's own translation for that card (title and body, plus the picture caption for fact cards). Numbers, INEC, PVC, BVAS and inecnigeria.org are written out the way they are spoken.
- Each card was split into short groups of sentences. Several takes were generated per group and the take with the lowest error in an automatic transcription was kept. Groups are joined with short pauses, loudness-normalised to −16 LUFS, and saved as 44.1 kHz mono MP3 at 128 kbps.
- **Listen check:** every finished clip was transcribed with Meta MMS ASR (`facebook/mms-1b-all`, yor and hau adapters) and compared with its text. Yoruba: 22 clips, mean character error 5.7% (max 9.8%). Generated Hausa: 14 clips, mean 6.3% (max 9.0%). The remaining errors are mostly the website name and the ASR dropping tone marks, not cut-off audio.
- The first eight Hausa clips and all Igbo clips are the user's recordings and were not changed.

Native speakers should still listen to the generated clips before the final submission.

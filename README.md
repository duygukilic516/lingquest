# LingQuest v12 Beginner-Tuned

This version keeps v8 microphone/transcription/AI feedback logic and restores the v7 Nova character + transition-tip behavior.

## Files
- `index.html`: user demo
- `admin.html`: admin analytics table
- `server.js`: backend for transcription, AI role-play, AI feedback, optional TTS
- `package.json`

## Local run
```bash
npm install
OPENAI_API_KEY=your_key npm start
```

Open:
- Demo: http://localhost:8787/
- Admin: http://localhost:8787/admin.html

## What works without an API key
- Level/topic/listening/activities
- Microphone permission and voice recording
- Browser SpeechRecognition if supported
- Rule-based role-play fallback
- Local feedback fallback

## What needs the API key
- Transcribing recorded speech when browser SpeechRecognition does not produce text
- Real AI conversation responses
- Personalized AI feedback
- Optional premium TTS


## Transcription path
LingQuest now uses a two-step transcription strategy:
1. Browser SpeechRecognition tries to produce instant text.
2. If the browser does not return text, the recorded audio Blob is sent to `/api/transcribe`, which calls OpenAI audio transcription.

The transcript is:
- shown in the speaking screen as “Latest transcript”
- sent to the AI role-play endpoint
- used in personalized feedback
- stored in analytics as `lastTranscript` / `transcripts`
- visible in the admin table


## v11 updates
- Each topic now has separate Beginner / Intermediate / Advanced content.
- Dialogues, quizzes, matching, blanks, role-play prompts, and feedback logic change by level.
- Live transcript display was strengthened; browser SpeechRecognition updates text while the user speaks.
- If browser transcription fails and no API is available, the demo uses a clearly marked estimated transcript so the role-play can continue.
- The rule-based role-play reacts to keywords and intent instead of only moving through fixed prompts.


## v12 changes
- No fake/estimated transcripts: if speech is not recognized, the user is asked to repeat.
- Browser SpeechRecognition is used first; `/api/transcribe` is used as backup when server/API key is available.
- Rule-based role-play now responds to recognized intents and slots instead of only moving through fixed prompts.
- Level-specific content was strengthened with CEFR-inspired focus, grammar targets, phrase targets, and harder activity questions.
- Feedback uses actual transcribed user turns when available.


## Speech-stable microphone flow
This version fixes repeated permission prompts by separating the flow:

1. `Start the dialogue 🎙` calls `getUserMedia()` once.
2. It also starts browser SpeechRecognition once.
3. The mic button never calls `getUserMedia()`.
4. The mic button never calls `SpeechRecognition.start()`.
5. The mic button only starts/stops MediaRecorder using the already active stream.
6. Transcription is read from the already-running SpeechRecognition segments, with `/api/transcribe` as backup if server/API exists.


## Learning-tuned changes
- The mic no longer auto-stops after 6.5 seconds; users tap again when they finish speaking.
- Topic options are now level-specific daily-life situations.
- Beginner / Intermediate / Advanced content is separated more clearly by grammar, phrase complexity, and communicative task.
- Multiple-choice questions are more challenging and use less obvious distractors.
- Activity purposes are separated:
  - Quiz = listening comprehension, detail, inference
  - Matching = vocabulary and phrase chunks
  - Fill-in-the-blank = grammar in context


## Level-topics update
- Each level now has completely different topic options:
  - Beginner: meeting someone new, weather small talk, ordering food
  - Intermediate: making a reservation, catching up with a friend, calling in sick
  - Advanced: answering presentation questions, discussing social media/attention, negotiating a deadline
- Activities were rewritten to match each topic:
  - Quiz = listening comprehension / detail / inference
  - Matching = vocabulary and phrase chunks
  - Blanks = grammar in context
- Role-play now uses each topic’s own adaptive turn flow, so the partner reacts to the user’s answer and asks a relevant next question.


## Four-topics update
Each level now has four topics:
- Beginner: meeting someone new, weather chat, restaurant ordering, grocery shopping
- Intermediate: reservation, friend catch-up, calling in sick, changing an appointment
- Advanced: presentation Q&A, deep friend discussion, deadline negotiation, diplomatic disagreement

The role-play logic now reacts to user-specific content such as food choices, side dishes, dates, reservation size, work constraints, and discussion keywords.


## Practice-flow update
- Multiple-choice distractors were made more plausible and less obviously wrong.
- Advanced grammar blanks were rewritten with more challenging C1-style structures.
- Speaking prompts were changed so they are not direct copies of the listening dialogue.
- Role-play responses now react more specifically to user choices, such as chicken → side dish options.
- After recording, the transcript is shown first. The user can re-record or click Send answer.


## Dialogue-polished update
- Multiple-choice options now use one correct answer and plausible but false distractors.
- Advanced grammar blanks were strengthened with more demanding structures.
- Selected matching sets were refined around phrase chunks and meanings.
- Role-play now avoids instructional prompts like “tell me...” or “try saying...”
- Role-play responses reflect the user’s actual content, such as school/classes, chicken/side dish, dates, workload, or project constraints.


## Final-polish update
- Practice questions were revised so distractors are plausible but definitely wrong.
- Grammar blanks were strengthened by level, especially advanced conditionals, hedging, and clause structures.
- Role-play now stores lightweight conversation memory and reacts to the user’s content.
- The partner no longer gives command-like prompts such as “tell me...” or “try saying...”.
- The conversation runs for around 5-6 user turns, then gives a natural closing line and enables feedback.


## Ultimate-fix update
- Quiz and grammar answer options are displayed in mixed positions, so the correct answer is not always first.
- Multiple-choice distractors were rewritten to be related to the dialogue but still clearly false.
- The speaking partner follows a fixed topic-specific sequence of questions and then ends with a closing line.
- The feedback button remains disabled until the closing line appears and the “Conversation complete” message is visible.
- Local scripted role-play is forced for consistent demo behavior without external AI/API.


## Challenge-final update
- Practice questions were made more detail-dependent, so users need the listening dialogue to answer accurately.
- Quiz distractors are now close to the dialogue but differ by key details, timing, wording, or inference.
- Matching and grammar tasks were made more context-specific and less translation-like.
- Quiz and grammar answer choices still appear in mixed positions.
- When the conversation ends, the mic button and recording controls disappear.
- The app shows “Conversation complete — you can continue to feedback now.” and only then enables feedback.


## Challenge-feedback update
- Practice questions are harder across all 12 level-specific topics.
- Quiz distractors are close to the listening dialogue but wrong by timing, detail, inference, or wording.
- Matching and grammar tasks are more context-dependent.
- Feedback now analyzes each user’s actual speaking transcript locally:
  - likely mistakes / weak spots
  - better alternatives
  - useful reusable phrases
  - personalized development points


## Beginner-tuned update
Beginner practice is now difficult through listening detail, not difficult wording:
- Questions use simple A1/A2 language.
- Learners still need to listen carefully for names, countries, weather, order details, prices, and quantities.
- Intermediate and Advanced challenge level is preserved.


## Shared stats on Netlify

This build includes Netlify Functions and Netlify Blobs so participant data is shared across browsers.

Files added:
- `netlify/functions/track.mjs`: receives demo events from `/api/track`
- `netlify/functions/events.mjs`: returns shared admin stats from `/api/events`
- `netlify.toml`: maps `/api/track` and `/api/events` to Netlify Functions
- `package.json`: includes `@netlify/blobs`

How to deploy:
1. Upload this whole folder/ZIP to Netlify, not only `index.html`.
2. Wait for Netlify to install dependencies and deploy functions.
3. Open your demo URL.
4. Open `/admin.html` from the same site to see shared stats.

Optional admin protection:
- In Netlify, go to Site configuration → Environment variables.
- Add `LINGQUEST_ADMIN_KEY` with your private access code.
- Then open `/admin.html`; it will ask for the access code.

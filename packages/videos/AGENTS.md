# Packages > Videos

The videos that the agent of `admins` creates with scenes: texts, lists, images, the app and the logo, with music.

## Structure

- `src/utils/video-script.ts` has what the agent writes, with the limits of each scene, and `video-timeline.ts` how long each one lasts.
- `src/components` has one `scene-*.tsx` for each kind, drawn by `video-composition.tsx`.
- `src/components/video-preview.tsx` plays the video in the chat, and `src/render.tsx` is the same one for the machine that creates the file.
- `scripts/prepare-sandbox.ts` leaves in Vercel a machine with Chrome and the scenes, and `src/utils/video-sandbox.ts` creates each video in a copy of it.

## Patterns

- The agent chooses the scenes, their order and their texts, and never writes code. The length, the sizes and the sounds come from the script.
- Every scene works in all the ratios and with any color, so its sizes come from the width and the height of the video.
- Every movement comes from the frame, never from CSS animations or timers, which are not in the file.
- Scenes change on the beat of the music, and the music grows in one of those changes. A new song needs its tempo measured, and no voices.
- The transition and the background are one for the whole video, in `video-transition.tsx` and `video-background.tsx`, and every scene gets them from `VideoPage`. A transition starts in the cut, with the scene that leaves over the next one. Shaders take too long in the machine that creates the file, so backgrounds are only CSS.
- The first frame already has its text, since it is the cover in LinkedIn.
- `video-script.ts`, `video-timeline.ts` and `video-input.ts` never import React, because the agent uses them.
- The colors are fixed and not from the theme of the app, because the video is the same in light and dark.
- All the packages of Remotion have the same exact version.

## A New Scene

1. Add its kind to `video-script.ts` and its seconds to `video-timeline.ts`.
2. Draw it in its `scene-*.tsx` and add it to `video-composition.tsx`. The typecheck fails until all of them have it.
3. Look at it in the four ratios, and run `bun run videos` in `apps/eve-admins`.

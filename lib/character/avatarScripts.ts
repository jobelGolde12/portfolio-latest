/**
 * Spoken scripts for the 3D avatar.
 *
 * Edit these strings to change what the character says. The pre-generated
 * audio files in public/audio/avatar/ must be regenerated to match.
 */
export const avatarScripts = {
  greeting: {
    en: "Hey! Welcome to my portfolio. I'm Jobel. It's great to have you here. Feel free to explore my projects, check out my skills, or ask me anything about my work. Make yourself comfortable, and let's get started.",
    short: "Hey, welcome back! Take a look around, and let me know what you'd like to explore.",
    fil: "Hey! Welcome sa portfolio ko. Ako si Jobel. Glad na nandito ka. Feel free na tingnan ang projects ko, explore my skills, or ask me about my work. Enjoy exploring!",
  },
} as const;

export type AvatarScriptKey = keyof typeof avatarScripts.greeting;
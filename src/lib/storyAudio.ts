/** One admin switch for the listen player on every story; on unless it was switched off. */
export const STORY_AUDIO_KEY = "story_audio_enabled";
export const storyAudioOn = (value: string | null | undefined): boolean => value !== "false";

# Sound Effects for Orbit Learn

This directory contains celebration and feedback sound effects for the Orbit Learn app.

## Required Sound Files

| Filename | Description | Duration | Recommended Source |
|----------|-------------|----------|-------------------|
| `xp-ding.mp3` | Short cheerful ding for XP gain | ~0.5s | [Mixkit - Positive notification](https://mixkit.co/free-sound-effects/notification/) |
| `badge-fanfare.mp3` | Celebratory fanfare for badge unlock | ~1s | [Mixkit - Achievement unlock](https://mixkit.co/free-sound-effects/game/) |
| `level-up.mp3` | Triumphant sound for level up | ~2s | [Mixkit - Video game win](https://mixkit.co/free-sound-effects/win/) |
| `streak-fire.mp3` | Fire whoosh + cheer for streak milestone | ~1s | [Pixabay - Fire whoosh](https://pixabay.com/sound-effects/search/fire/) |
| `welcome-cheer.mp3` | Celebration for welcome bonus | ~1.5s | [Pixabay - Kids cheering](https://pixabay.com/sound-effects/search/cheer/) |
| `button-click.mp3` | Subtle tap sound for buttons | ~0.1s | [Mixkit - Click](https://mixkit.co/free-sound-effects/click/) |

## Recommended Free Sources (Royalty-Free, No Attribution Required)

1. **Mixkit** - https://mixkit.co/free-sound-effects/
   - Great for game and notification sounds
   - 100% free for commercial use

2. **Pixabay Sound Effects** - https://pixabay.com/sound-effects/
   - Wide variety of celebration sounds
   - No attribution required

3. **Uppbeat** - https://uppbeat.io/sfx
   - High-quality winner/celebration sounds
   - Free tier available

## Sound Requirements

- **Format**: MP3 (for best cross-browser compatibility)
- **Size**: Keep each file under 50KB for fast loading
- **Quality**: 128kbps is sufficient for short effects
- **Volume**: Normalize to similar levels across all files

## Testing Sounds

After adding sound files, test them by:
1. Enable sounds in the app settings
2. Complete actions that trigger each sound:
   - XP gain: Complete any learning activity
   - Badge: Earn a new badge
   - Level up: Gain enough XP to level up
   - Streak: Maintain or extend your learning streak

## Fallback Behavior

If a sound file is missing or fails to load, the app will:
- Log a warning to console
- Continue without playing the sound
- Not affect user experience

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.1.1] - 2026-12-04

### Changed

- New videos behind doors 9 and 17

## [2.1.0] - 2026-12-02

The final video selection, new art, and the Back button.

### Added

- The browser's Back button closes an open video, and from the calendar returns to the title screen
- All 24 doors now have a video, so no door shows ↻ anymore, and the videos are the final selection
- Animations: a piano, a skater, a dog on a couch, a dog in a tree, a popping box, a fireplace, a baking dog at a table, and a portrait
- A crackling fire as ambience sound

### Changed

- New hand-drawn background with all 24 doors in new places
- The title screen shows an animated dog in a tree instead of the angel
- The calendar opens panned to a new starting spot
- On iPhone and iPad, a swipe from the screen edge pans the calendar instead of going back

### Removed

- Archive link for 2025 edition is removed until a proper design concept arrives
- The 2025 animals (angel, cat, dog, pig, troll, witch), the falling snow, and the wind ambience

## [2.0.0] - 2026-11-30

The 2026 edition.

### Added

- The first 13 videos of 2026
- The 2025 edition at `/2025/`, linked from the title screen
- `#unlock` in the URL opens every door, for testing
- Tests for the door date lock and for loading the video thumbnails (`npm test`)
- Doors without a video yet show ↻ "not there yet", and clicking one reloads the page

### Changed

- Doors unlock in December 2026
- Opened doors are saved per edition, and the 2025 entry is deleted
- Every door id matches its label (doors 1 and 12 swapped ids)
- Videos ask YouTube to start with captions off
- `npm run build` no longer reads Parcel's cache, so a stale cache can't end up in a release

### Removed

- The 2025 videos
- GitHub Pages deployment

### Fixed

- The build supports iOS Safari 15 and later, so the animations run on older iPhones
- One door without a video no longer blanks the thumbnails of every door
- Doors opened in 2025 no longer appear open
- Saved doors only reopen once their day has come
- A saved door that no longer exists, or unreadable saved data, no longer stops the calendar from starting

## [1.0.0] - 2025-12-17

### Added

- Title page with drawn images and an image start button
- Fill all 24 doors
- Include animations
- Doors unlock day by day in December
- Pan the calendar by dragging, with clicks on doors told apart from drags
- Kinetic scrolling with friction
- Border around the calendar
- Favicon
- GitHub Pages deployment

### Changed

- Use hand-drawn label images
- Remove Speaker Test
- Witch flies behind the snow
- Quieter sound for locked doors
- Swap two videos

### Fixed

- Vertical panning and scrolling on iOS

## [0.6.0] - 2025-11-28

### Added

- Prepare 24 doors
- Prepare first 6 content packages

## [0.5.0] - 2025-11-27

### Fixed

- Avoid audio initialization warning
- Do not auto-resume manually paused audio

## [0.4.0] - 2025-11-26

### Added

- Audio-visual feedback for locked doors
- Bells for opening doors
- Remember last scroll position
- Make initial position adjustable
- Speaker test

### Changed

- Switch back to 2560x1440 format
- Remove title-sliding

### Fixed

- Space-bar no longer starts scroll

## [0.3.0] - 2025-11-22

### Added

- stop-motion animation
- fullscreen-toggle

### Fixed

- Show content thumbnails while curtain is lifted

## [0.2.0] - 2025-11-21

### Added

- edge-blur overlay
- snow overlay
- play door sound
- play wind ambience sound
- global audio-toggle
- pause audio while browser tab is hidden

### Changed

- switch to larger bg image (3200x1800)
- slide-transition to calendar

---
title: "Audio"
---

An audio player. It decodes with ffmpeg and plays through the default output
device; with `controls: true` it draws a compact bar with a play button, a
scrubber and the position.

[All components](/components/)

<div class="goi-demo" style="height: 140px">
  <iframe src="/wasm/components/index.html?component=audio" title="Audio live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
Audio {
	id:       podcast
	width:    100%
	height:   64
	src:      "goi://images/episode.mp3"
	controls: true
	volume:   0.8
}
```

`src` is a path inside the `assets` directory (`goi://`), a relative path the
app loaded, a path on the machine, or a URL ffmpeg can open: `http`/`https`
(including HLS), `rtmp`, `rtsp`, `srt`, `udp` and the rest.

## Interaction

With `controls: true` (the default) the element is one bar: a play/pause button,
a scrubber and the position. Clicking the button toggles playback, clicking the
track seeks, and the pointer over the bar shows the pointer cursor.

With `controls: false` the element keeps its box and draws nothing. That is what
a design that draws its own transport wants: point the buttons at the player by
id, and the same calls work from Go.

```goi
Audio {
	id:       podcast
	controls: false
}

Button {
	label:   "Play"
	leadingIcon:    play_arrow
	onClick: podcast.play
}
```

## Background playback

`mediaSession: true` publishes the player to the operating system's media
session. On Android a foreground service keeps the audio alive when the app is
in the background, and the lock screen and the media notification carry play,
pause, seek and stop. The service appears once the player starts and goes away
when it is stopped. One Audio is chosen: a playing one wins over a paused one.

```goi
Audio {
	src:          "audio/episode.mp3"
	mediaSession: true
	title:        "Episode 12"
	artist:       "The show"
	loop:         false
}
```

`title` and `artist` are the metadata the session shows; an empty title falls
back to the file name. The desktop has no system media session, so the two
metadata properties and the switch do nothing there.

The Android notification and the lock screen use the system MediaSession; the
player keeps its own controls too. A design can still call `play`, `pause`,
`seek` and the rest from Go, and the session follows the player state.

## Lazy players

`lazy: true` lets the control bar and its box lay out at once, but waits to probe
the file and start a decoder until the player scrolls into view. Autoplay waits
for the same moment. A player that has been loaded stays loaded when it scrolls
away.

## Properties

| Property | Type | Notes |
|---|---|---|
| `src` | string | container path, machine path, or a URL ffmpeg opens (HLS, RTMP, RTSP, SRT, UDP) |
| `referer` | string | HTTP Referer header for streams whose CDN requires one; empty by default |
| `mediaSession` | bool | publish the player to the OS media session; `false` by default |
| `title` | string | the media session title; empty uses the file name |
| `artist` | string | the media session artist |
| `controls` | bool | draw the built-in bar; `true` by default |
| `lazy` | bool | defer probing and opening the source until the box is on screen; `false` by default |
| `autoplay` | bool | start as soon as the element appears |
| `loop` | bool | restart at the end |
| `muted` | bool | play without sound |
| `volume` | number | 0 to 1; 1 by default |
| `startAt` | number | where playback begins, in seconds |
| `buffer` | number | how far ahead the decoder runs, in seconds; 1.5 by default, at most 10 |
| `audioTrack` | number | which audio stream to play, 0 being the first |
| `controlsIconColor` | color | play/pause icon colour; 0 keeps the scheme's |
| `controlsTextColor` | color | clock and LIVE label colour; 0 keeps the scheme's |
| `controlsTrackColor` | color | scrubber track, played part and knob; 0 keeps the scheme's |
| `variant` | enum | `normal` (a plain track and loading ring, the default) or `wavy` (both as a moving ribbon) |
| `color` | color | the scrubber's played part and handle, and the loading ring; unset keeps the scheme's primary, or white over a video |
| `surfaceColor` | color | the bar's background, alpha included; on a video it also paints the loading area; unset keeps the translucent theme colour |
| `subtitles` | string | an SRT file; local path, `goi://` asset, or URL; empty draws none |
| `subtitleFontSize` | number | caption size in dp; 0 follows the player's own |
| `subtitleColor` | color | caption colour; 0 keeps white |
| `subtitleFontWeight` | number | caption weight: a number, or `normal`, `bold`, `bolder`, `lighter`; 0 keeps 400 |
| `subtitleShadow` | shadow | a shadow behind the caption glyphs, for busy video |
| `subtitleBackground` | color | a plate behind each caption line; 0 draws none |

Every element also accepts the [common properties](/guide/common-properties/).

## Methods

Both the design and Go drive the player through the same operations.

| Method | Does |
|---|---|
| `play()` | start, or resume from the pause |
| `pause()` | stop the clock and the sound, keeping the position |
| `stop()` | rewind to the start and hold it there |
| `toggle()` | play a paused player, pause a playing one |
| `seek(seconds)` | jump to a position |
| `volume(0..1)` | set the volume |
| `audioTrack(0)` | pick an audio stream, 0 being the first |

From a design, write the method inside an inline function on the element's id:

```goi
Button {
	onClick: func() { clip.seek(12) }
}
```

From Go:

```go
podcast := w.MustByID[*ui.Audio]("podcast")
app.PlayMedia(podcast)
app.PauseMedia(podcast)
app.ToggleMedia(podcast)
app.StopMedia(podcast)
app.SeekMedia(podcast, 12*time.Second)
app.SetMediaVolume(podcast, 0.5)
```

The state is on the node too: `Playing`, `Paused`, `Ended`, `Position`,
`Duration`, and `LoadErr`. `OnPlay`, `OnPause`, `OnEnd` and `OnSeeked` subscribe
to the changes, and a design spells those `onPlay`, `onPause` and `onEnd`.

## Go helpers

The player state is also readable without touching a prop:

```go
at, total, ok := ui.MediaPosition(podcast) // both durations, ok when loaded
if err := ui.MediaError(podcast); err != nil {
	log.Print(err)
}
if ui.IsPlayingMedia(podcast) {
	// the transport is running
}
if !ui.MediaAvailable() {
	// ffmpeg was not found; MediaError explains what was tried
}
```

`MediaPosition` returns the current position and total duration. `MediaError`
is the same reason the player failed to open or decode, and `MediaAvailable`
reports whether an ffmpeg binary was found for this process.

## Audio tracks

A file with several audio streams offers them as a choice: `audioTrack: 1` picks
the second, and `podcast.audioTrack(1)` or `app.SetMediaAudioTrack(podcast, 1)`
switches at runtime. Only the decoder is reopened, so the switch is a beat of
silence and nothing more; the index is clamped to the streams the file has.
`Audio.AudioTracks` is how many there are.

## Live streams

An audio `src` may be a stream as well: `rtmp`, `rtsp`, `srt`, `udp` or an HLS
`http` URL. Only an `http://` or `https://` URL counts as a network source, so a
local path whose name starts with `http` still opens from disk. A network source
with no length is treated as live — there is no scrubber, `seek()` is ignored,
and a dropped connection is reopened after a second instead of ending the sound.
`buffer` is how far ahead the device is fed, so a live feed wants a second or
less.

## Buffering

`buffer` is how many seconds of sound to keep ready, 1.5 by default and at most
10. The samples wait in the output device, not in a Go slice, so a two hour file
uses the same memory as a ten second one and a slow disk still plays smoothly.
`Audio.Buffered` reports how much is waiting.

## How it stays fast

- The decoder is an ffmpeg child process on its own goroutine, never the frame
  loop, so a slow decode cannot stall the window.
- A pause stops the decoding and leaves the event loop free to sleep: an idle
  player costs nothing.
- Stopping or closing a player closes its ffmpeg decoder at once, so a blocked
  network read cannot hold up the next player.
- Sound is held in the output device about as far ahead as `buffer` asks (never
  more than 2 MiB), not decoded into memory up front, so a two hour file uses
  the same memory as a ten second one.

## Requirements

ffmpeg has to be on `PATH`, or `GOI_FFMPEG` has to point at the binary. It is a
single dependency that covers every container and codec a desktop app meets, and
it is packaged on Linux, macOS and Windows. An app without it still runs: the
player shows `LoadErr` in its box instead of failing the frame.

A phone has no ffmpeg to install, so `goi` ships one. The first `goi run -d
android` or `goi pack --os android` downloads ffmpeg's source, builds it with
the NDK together with a static OpenSSL for https, and caches both in
`~/android-deps`; every build after that copies the player into the APK as
`libffmpeg.so`. The activity hands Go the
directory Android extracted the libraries into, because that is the one place an
app is allowed to execute a binary. The first phone build takes a few minutes
and the binary adds about 19 MB to the package. `GOI_FFMPEG_ANDROID` names an
already built binary to use instead of building one.

That build is LGPL: a release that carries it includes the licence as
`assets/ffmpeg/COPYING.LGPLv2.1`. It keeps every demuxer and decoder a phone
meets — mp4, m4a, webm, mkv, mp3, flac, ogg, aac, mpeg-ts and HLS — and the
file, pipe, http, https, rtmp, rtsp and udp protocols. Android has no TLS
library to link against, so goi builds a static OpenSSL first and links it in;
an `https` stream plays the same as a local file.

`ui.MediaAvailable()` reports whether a decoder was found, which is what a
settings page or a fallback message reads.

## Limits

- A seek restarts the decoder at the new offset, which costs a moment.
- Playback rate is not exposed yet.
- One track at a time: a second player pauses nothing, but both share the
  output device, so two at once means both are heard.
- A `referer` is sent only for `http`/`https` sources; a CDN that rejects
  requests without the right Referer shows the HTTP status under `LoadErr`.

import { audioPlayer } from './audio-player.js'
import { assetLoader } from './asset-loader.js'

class UI {
  $app = null
  $animations = []

  constructor () {
    this.$app = this.selectElement('#app')
  }

  revealCalendar () {
    this.selectElement('#title-screen').remove()
  }

  async renderCalendarAssets () {
    const assets = assetLoader.assetMapping
    const $calendar = ui.selectElement('#calendar')
    await this.renderBackground($calendar, assets)
    this.renderDoors($calendar, assets)
    this.renderAnimations($calendar, assets)
  }

  async renderBackground ($calendar, { background }) {
    // ensure the image is loaded before applying to avoid flicker
    await assetLoader.refreshImage(background.filename)
    $calendar.style.backgroundImage = `url('images/${background.filename}')`
    $calendar.style.width = `${background.width}px`
    $calendar.style.height = `${background.height}px`
  }

  renderDoors ($calendar, { doors }) {
    $calendar.innerHTML = ''
    doors.forEach(door => $calendar.appendChild(this.buildDoorElement(door)))
  }

  renderAnimations ($calendar, { animations }) {
    animations.forEach(animation => {
      const $animation = document.createElement('animation-sequence')
      $animation.config = {
        ...animation,
        images: animation.filenames.map(filename =>
          assetLoader.getImage(filename)
        )
      }
      $calendar.appendChild($animation)
      this.$animations.push($animation)
    })
  }

  updateAnimations (frameIndex) {
    this.$animations.forEach($animation => {
      $animation.onTick(frameIndex)
    })
  }

  reopenDoors (openedDoors = {}) {
    document.querySelectorAll('calendar-door').forEach($door => {
      if (openedDoors[$door.id]) $door.openIfAllowed()
    })
  }

  buildDoorElement (door) {
    const $door = document.createElement('calendar-door')
    $door.config = door
    return $door
  }

  handleForbiddenDoor ($door) {
    $door.shake()
    this.playSound('forbidden')
  }

  async playSound (name) {
    if (audioPlayer.isPaused) return

    await audioPlayer.playSound(name, { volume: this.volumeOf(name) })
  }

  playAmbience () {
    audioPlayer.playAmbienceTrack('fire', { volume: this.volumeOf('fire') })
  }

  volumeOf (name) {
    return assetLoader.audioInfo[name]?.volume ?? 1.0
  }

  stopAmbience () {
    audioPlayer.stopAmbienceTrack('fire')
  }

  updateProgressBar ($bar, progress, minValue = 2) {
    // showing at least minValue indicates activity
    $bar.setAttribute('value', Math.max(progress, minValue))
  }

  configurePackages () {
    assetLoader.assetMapping.doors.forEach(door => {
      const $door = ui.selectElement(`#${door.id}`)
      const pkg = assetLoader.assetMapping.packages[door.packageId]
      $door.packageConfig = pkg
    })
  }

  enterFullscreen () {
    if (document.fullscreenElement) return
    this.$app.requestFullscreen()
  }

  exitFullscreen () {
    if (!document.fullscreenElement) return
    document.exitFullscreen()
  }

  selectElement (selector) {
    const $el = document.querySelector(selector)
    if (!$el) {
      throw new Error(`UI element not found: ${selector}`)
    }

    return $el
  }
}

export const ui = new UI()

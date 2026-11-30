import './components/index.js'

import { contextManager } from './contexts/context-manager.js'
import { TitleContext } from './contexts/title-context.js'
import { audioPlayer } from './audio-player.js'
import { removeLegacyData } from './storage.js'

const main = () => {
  if (location.hash === '#reset') {
    localStorage.clear()
  }
  removeLegacyData()

  contextManager.change(new TitleContext())
}

document.addEventListener('DOMContentLoaded', main, { once: true })

// Back landed on the title entry (state null, the page as loaded). The
// calendar can't be left and entered again, so start over with a reload.
const onPopState = event => {
  if (event.state === null) location.reload()
}

window.addEventListener('popstate', onPopState)

const initAudio = () => {
  audioPlayer.init()
  document.removeEventListener('click', initAudio)
}

document.addEventListener('click', initAudio)

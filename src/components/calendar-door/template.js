import * as css from 'bundle-text:./calendar-door.css'

export const template = document.createElement('template')

template.innerHTML = `
  <style>${css}</style>

  <main>
    <div part="door-backdrop" class="door-backdrop">
      <loading-spinner></loading-spinner>
    </div>

    <div class="content-wrapper">
      <div id="door-content" class="door-content">
        <div id="play-icon" class="play-icon hide" tabindex="0" role="button" aria-label="Play">
        </div>
        <div id="reload" class="reload hide" tabindex="0" role="button" aria-label="not there yet, reload the page">
          <span class="reload-icon" aria-hidden="true">↻</span>
          <span class="reload-text">not there yet</span>
        </div>
      </div>
    </div>

    <div id="door-frame" class="door-frame">
      <div class="label-container" part="label-container">
        <div id="label-text" class="label-text"></div>
      </div>
    </div>
  </main>
`

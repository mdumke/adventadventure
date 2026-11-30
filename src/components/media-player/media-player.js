/*
 * Web component to show an embedded youtube video in a lightbox overlay.
 *
 */

import { template } from './template.js'

/**
 * @element media-player
 * @summary A media player lightbox for displaying images or videos.:w
 *
 * @part overlay - The overlay background element.
 * @part close-button - The button to close the lightbox.
 */
class MediaPlayer extends HTMLElement {
  constructor () {
    super()
    this.attachShadow({ mode: 'open' })
    this.shadowRoot.appendChild(template.content.cloneNode(true))
    this.$overlay = this.shadowRoot.querySelector('[part="overlay"]')
    this.$closeButton = this.shadowRoot.querySelector('[part="close-button"]')
  }

  connectedCallback () {
    this.classList.add('hide')
    this.$overlay.addEventListener('click', this.close)
    this.$closeButton.addEventListener('click', this.close)
  }

  disconnectedCallback () {
    this.$overlay.removeEventListener('click', this.close)
    this.$closeButton.removeEventListener('click', this.close)
  }

  displayImage (event) {
    const { src } = event.detail
    // captions start off: a cc_lang_pref without cc_load_policy=1 means
    // "not by default" (documented), cc_load_policy=0 isn't documented
    this.$overlay.innerHTML = `
    <iframe
      src="${src}&autoplay=1&rel=0&cc_lang_pref=en&cc_load_policy=0"
      frameborder="0"
      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen
    ></iframe>
    `
    this.classList.remove('hide')
  }

  get isOpen () {
    return !this.classList.contains('hide')
  }

  // called by a click, or without an event when Back closes the player;
  // closing with × runs it twice (the click, then the popstate it causes)
  close = e => {
    if (!this.isOpen) return
    if (e?.target.tagName === 'IMG') return

    this.classList.add('hide')
    this.$overlay.innerHTML = ''

    this.dispatchEvent(
      new CustomEvent('player-closed', {
        bubbles: true,
        composed: true
      })
    )
  }
}

customElements.define('media-player', MediaPlayer)

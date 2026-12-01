/*
 * Web component that allows panning of its content area.
 *
 */

import { template } from './pannable-container.template.js'

/**
 * @element pannable-container
 * @summary Container web component that allows panning of its content area.
 *
 * @fires pan-start - Fired when a pan operation starts.
 * @fires pan-update - Fired when the pan position is updated.
 * @fires pan-end - Fired when a pan operation ends.
 */
class PannableContainer extends HTMLElement {
  constructor () {
    super()
    this.attachShadow({ mode: 'open' })
    this.shadowRoot.appendChild(template.content.cloneNode(true))
    this.$viewport = this.shadowRoot.querySelector('.viewport')
    this.$contentArea = this.shadowRoot.querySelector('.content-area')

    // state
    this.currentX = 0
    this.currentY = 0
    this._dragging = false
    this._maybeDragging = false
    this._startClientX = 0
    this._startClientY = 0
    this._startX = 0
    this._startY = 0

    // bounds
    this._maxX = 0
    this._maxY = 0

    // animation frame
    this._rafId = null
    this._frameRequested = false
    this._pendingX = 0
    this._pendingY = 0

    // resize observer
    this._ro = null

    // tap vs drag threshold (in pixels)
    this._dragThreshold = 6

    // touches starting this close to the left or right edge (in pixels)
    // can't start the browser's swipe back on iOS
    this._edgeGuard = 20

    // pointer tracking
    this._activePointerId = null

    // suppress click after drag
    this._suppressNextClick = false

    // velocity tracking
    this._lastMoveTime = 0
    this._lastX = 0
    this._lastY = 0
    this._velocityX = 0
    this._velocityY = 0
    this._maxVelocityX = 0.8
    this._maxVelocityY = 0.8
    this._friction = 0.003
  }

  connectedCallback () {
    this._registerListeners()
    this._ro = new ResizeObserver(this._resize)
    this._ro.observe(this.$viewport)
    this._ro.observe(this.$contentArea)
    this._resize()
  }

  disconnectedCallback () {
    this._removeListeners()
    if (this._ro) {
      this._ro.disconnect()
      this._ro = null
    }
    this._cancelFrame()
  }

  panTo (x, y) {
    const clampedX = this._clampX(x)
    const clampedY = this._clampY(y)
    this._applyTransform(clampedX, clampedY)
    this._emitEvent('pan-update', { x: clampedX, y: clampedY })
  }

  // Pans so the point (x, y) inside $el lands at (anchorX, anchorY) of the
  // viewport, given as fractions of its width and height. Clamping still
  // applies, so near the image's edges the point lands as close as it can.
  focusOn ($el, x, y, { anchorX = 0.5, anchorY = 0.5 } = {}) {
    // bounds may be stale if content just changed size
    this._resize()

    const { vw, vh } = this._getDimensions()
    const elRect = $el.getBoundingClientRect()
    const contentRect = this.$contentArea.getBoundingClientRect()

    const contentX = elRect.left - contentRect.left + x
    const contentY = elRect.top - contentRect.top + y

    this.panTo(anchorX * vw - contentX, anchorY * vh - contentY)
  }

  _onPointerDown = e => {
    if (!this._isLeftButtonEvent(e)) return
    if (this._isValidPointerEvent(e)) return

    // mark potential drag start
    this._maybeDragging = true
    this._activePointerId = e.pointerId
    this._suppressNextClick = false

    // record initial coordinates
    this._startClientX = e.clientX
    this._startClientY = e.clientY
    this._startX = this.currentX
    this._startY = this.currentY

    // cancel inertia
    this._cancelFrame()
    this._velocityX = 0
    this._velocityY = 0

    window.addEventListener('pointerup', this._onPointerUp)
    window.addEventListener('pointercancel', this._onPointerUp)
    window.addEventListener('pointermove', this._onPointerMove)
  }

  _onPointerUp = e => {
    this._maybeDragging = false
    this._activePointerId = null
    this.$viewport.releasePointerCapture?.(e.pointerId)

    window.removeEventListener('pointermove', this._onPointerMove)
    window.removeEventListener('pointerup', this._onPointerUp)
    window.removeEventListener('pointercancel', this._onPointerUp)

    if (!this._dragging) return

    this._dragging = false
    this._suppressNextClick = true

    if (this._frameRequested) {
      this._flushFrame()
    }

    this._emitEvent('pan-end', { x: this.currentX, y: this.currentY })

    if (Math.abs(this._velocityX) > 0 || Math.abs(this._velocityY) > 0) {
      this._startInertia()
    }
  }

  _onPointerMove = e => {
    if (!this._isValidPointerEvent(e)) return

    if (!this._dragging) {
      if (!this._maybeDragging) return
      if (!this._sufficientDistance(e)) return

      this._startDragging()
    }

    this._drag(e)
  }

  _isLeftButtonEvent (e) {
    return (e.buttons & 1) === 1
  }

  _isValidPointerEvent (e) {
    return (
      this._activePointerId !== null && e.pointerId === this._activePointerId
    )
  }

  _sufficientDistance (e) {
    const dx = e.clientX - this._startClientX
    const dy = e.clientY - this._startClientY
    const dist = Math.hypot(dx, dy)
    return dist >= this._dragThreshold
  }

  _startDragging () {
    this.$viewport.setPointerCapture(this._activePointerId)

    this._maybeDragging = false
    this._dragging = true

    // prepare velocity tracking
    this._lastMoveTime = 0
    this._velocityX = 0
    this._velocityY = 0

    this._emitEvent('pan-start', { x: this.currentX, y: this.currentY })
  }

  _drag (e) {
    e.preventDefault() // prevent selection/scroll while dragging

    const dx = e.clientX - this._startClientX
    const dy = e.clientY - this._startClientY

    const targetX = this._startX + dx
    const targetY = this._startY + dy

    this._pendingX = this._clampX(targetX)
    this._pendingY = this._clampY(targetY)

    if (!this._frameRequested) {
      this._frameRequested = true
      this._rafId = requestAnimationFrame(() => this._flushFrame())
    }

    this._updateVelocity()
  }

  _flushFrame () {
    this._frameRequested = false
    this._applyTransform(this._pendingX, this._pendingY)
  }

  _cancelFrame () {
    cancelAnimationFrame(this._rafId)
    this._rafId = null
    this._frameRequested = false
  }

  _applyTransform (x, y) {
    this.currentX = x
    this.currentY = y
    this.$contentArea.style.transform = `translate3d(${x}px, ${y}px, 0)`
    this._emitEvent('pan-update', { x, y })
  }

  _updateVelocity () {
    const now = performance.now()

    if (this._lastMoveTime !== 0) {
      const dt = now - this._lastMoveTime
      if (dt > 0) {
        this._velocityX = (this._pendingX - this._lastX) / dt
        this._velocityY = (this._pendingY - this._lastY) / dt

        this._velocityX = this._clampVelocityX(this._velocityX)
        this._velocityY = this._clampVelocityY(this._velocityY)
      }
    }

    this._lastMoveTime = now
    this._lastX = this._pendingX
    this._lastY = this._pendingY
  }

  _startInertia () {
    // cancel any running inertia frame
    this._cancelFrame()

    if (this._velocityX === 0 && this._velocityY === 0) return

    const minVelocity = 0.03 // minimum velocity in px/ms

    let lastTime = performance.now()

    const step = now => {
      // compute delta time in ms
      // cap to avoid huge leaps if tab was in background
      let dt = Math.min(now - lastTime, 50)
      lastTime = now
      if (dt <= 0) {
        this._rafId = requestAnimationFrame(step)
        return
      }

      // exponential decay factor for this frame (frame-time aware)
      const decay = Math.exp(-this._friction * dt)
      this._velocityX *= decay
      this._velocityY *= decay

      // velocities are px per ms, dt is ms
      const nextX = this.currentX + this._velocityX * dt
      const nextY = this.currentY + this._velocityY * dt

      const clampedX = this._clampX(nextX)
      const clampedY = this._clampY(nextY)

      this._applyTransform(clampedX, clampedY)

      // om a boundary, zero velocity on that axis so it doesn't fight the clamp
      if (clampedX !== nextX) this._velocityX = 0
      if (clampedY !== nextY) this._velocityY = 0

      // stop when both velocity components are under threshold
      if (
        Math.abs(this._velocityX) <= minVelocity &&
        Math.abs(this._velocityY) <= minVelocity
      ) {
        this._velocityX = 0
        this._velocityY = 0
        this._rafId = null
        return
      }

      this._rafId = requestAnimationFrame(step)
    }

    this._rafId = requestAnimationFrame(step)
  }

  _clampX (x) {
    return Math.max(-this._maxX, Math.min(0, x))
  }

  _clampY (y) {
    return Math.max(-this._maxY, Math.min(0, y))
  }

  _clampVelocityX (vx) {
    return Math.max(-this._maxVelocityX, Math.min(this._maxVelocityX, vx))
  }

  _clampVelocityY (vy) {
    return Math.max(-this._maxVelocityY, Math.min(this._maxVelocityY, vy))
  }

  _resize = () => {
    const { vw, vh, cw, ch } = this._getDimensions()

    this._maxX = Math.max(0, cw - vw)
    this._maxY = Math.max(0, ch - vh)

    const newX = this._clampX(this.currentX)
    const newY = this._clampY(this.currentY)

    if (newX !== this.currentX || newY !== this.currentY) {
      this._applyTransform(newX, newY)
    }
  }

  _getDimensions () {
    const { clientWidth, clientHeight } = this.$viewport
    const { scrollWidth, scrollHeight } = this.$contentArea

    return {
      vw: clientWidth || this.$viewport.getBoundingClientRect().width,
      vh: clientHeight || this.$viewport.getBoundingClientRect().height,
      cw: scrollWidth || this.$contentArea.getBoundingClientRect().width,
      ch: scrollHeight || this.$contentArea.getBoundingClientRect().height
    }
  }

  // On iOS a swipe from the left or right edge goes back or forward.
  // Cancelling its touchstart keeps it a pan: the panner uses pointer events,
  // which still arrive. It also cancels the tap's click, so a door tapped
  // inside the strip doesn't open.
  _onTouchStart = e => {
    const width = window.innerWidth
    const atEdge = [...e.changedTouches].some(
      t => t.clientX < this._edgeGuard || t.clientX > width - this._edgeGuard
    )

    if (atEdge) e.preventDefault()
  }

  _onClickCapture = e => {
    if (this._suppressNextClick) {
      e.stopImmediatePropagation()
      e.preventDefault()
      this._suppressNextClick = false
    }
  }

  _emitEvent (name, detail = {}) {
    this.dispatchEvent(
      new CustomEvent(name, {
        detail,
        bubbles: true,
        composed: true
      })
    )
  }

  _registerListeners () {
    this.$viewport.addEventListener('pointerdown', this._onPointerDown)
    // not passive, so preventDefault() counts
    this.$viewport.addEventListener('touchstart', this._onTouchStart, { passive: false })
    this.addEventListener('click', this._onClickCapture, true)
  }

  _removeListeners () {
    this.$viewport.removeEventListener('pointerdown', this._onPointerDown)
    this.$viewport.removeEventListener('touchstart', this._onTouchStart)
    this.removeEventListener('click', this._onClickCapture, true)
    window.removeEventListener('pointermove', this._onPointerMove)
    window.removeEventListener('pointerup', this._onPointerUp)
    window.removeEventListener('pointercancel', this._onPointerUp)
  }
}

if (!customElements.get('pannable-container')) {
  customElements.define('pannable-container', PannableContainer)
}

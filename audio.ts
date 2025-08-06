export function playCompletionSound() {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    
    // Create gentle, happy celebration sound
    const playTone = (frequency: number, startTime: number, duration: number, volume: number = 0.05, waveType: OscillatorType = 'sine') => {
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      oscillator.frequency.setValueAtTime(frequency, startTime)
      oscillator.type = waveType
      
      gainNode.gain.setValueAtTime(0, startTime)
      gainNode.gain.linearRampToValueAtTime(volume, startTime + 0.05)
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration)
      
      oscillator.start(startTime)
      oscillator.stop(startTime + duration)
    }
    
    const now = audioContext.currentTime
    
    // Gentle, pleasant success melody - like wind chimes
    // Happy ascending notes
    playTone(523.25, now, 0.4, 0.04)          // C5 - soft start
    playTone(659.25, now + 0.2, 0.4, 0.05)    // E5 - gentle rise
    playTone(783.99, now + 0.4, 0.4, 0.06)    // G5 - building joy
    playTone(1046.50, now + 0.6, 0.5, 0.07)   // C6 - sweet peak
    
    // Magical sparkle notes - very soft
    playTone(1318.51, now + 0.8, 0.3, 0.03, 'triangle')  // E6 - like little bells
    playTone(1567.98, now + 1.0, 0.3, 0.03, 'triangle')  // G6 - twinkling
    
    // Gentle closing harmony
    playTone(523.25, now + 1.2, 0.6, 0.04)    // C5 - peaceful end
    playTone(659.25, now + 1.2, 0.6, 0.03)    // E5 - soft harmony
    playTone(783.99, now + 1.2, 0.6, 0.03)    // G5 - completing the chord
    
  } catch (error) {
    console.warn('Could not play completion sound:', error)
  }
}
